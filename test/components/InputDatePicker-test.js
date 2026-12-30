import assert from 'assert';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import $ from 'jquery';
import DateRange from '../../src/components/DateRange';
import InputDatePicker from '../../src/components/InputDatePicker';

// The plugin positions its widget against the nearest non-static ancestor and
// throws without one, so every picker renders inside a positioned container.
function mount(element) {
  const container = document.createElement('div');
  container.style.position = 'relative';
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(element));
  return {
    unmount() {
      act(() => root.unmount());
      container.remove();
    },
  };
}

function plugin(input) {
  return $(input).data('DateTimePicker');
}

function flushTimers() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('InputDatePicker', () => {
  function renderRange(onChange) {
    const inputs = {};
    const mounted = mount(
      <DateRange startDate="" endDate="" onChange={onChange}>
        {(start, end) => (
          <div>
            <InputDatePicker
              identifier={start.name}
              startDate={start.value}
              onApply={(value) => start.onChange({ [start.name]: value })}
              inputRef={(input) => {
                inputs.start = input;
                start.inputRef(input);
              }}
            />
            <InputDatePicker
              identifier={end.name}
              startDate={end.value}
              onApply={(value) => end.onChange({ [end.name]: value })}
              inputRef={(input) => {
                inputs.end = input;
                end.inputRef(input);
              }}
            />
          </div>
        )}
      </DateRange>
    );
    return { ...mounted, inputs };
  }

  it('applies an end-first selection to the mounted range and opens the start picker at that date', async () => {
    const changes = [];
    const { inputs, unmount } = renderRange((change, initialising) => changes.push([change, initialising]));

    plugin(inputs.end).show();
    $(inputs.end).val('2027-01-20');
    act(() => plugin(inputs.end).hide());

    assert.deepStrictEqual(changes, [[{ endDate: '2027-01-20' }, true]]);
    assert.strictEqual(plugin(inputs.start).viewDate().format('YYYY-MM-DD'), '2027-01-20');
    assert.strictEqual(document.activeElement, inputs.start);

    // Focusing the start input opened its picker; closing the form now must not error.
    unmount();
    await flushTimers();
  });

  it('does not apply an unapplied value when the range unmounts with the end picker open', () => {
    const changes = [];
    const { inputs, unmount } = renderRange((change) => changes.push(change));

    plugin(inputs.end).show();
    $(inputs.end).val('2027-01-20');

    assert.doesNotThrow(unmount);
    assert.deepStrictEqual(changes, []);
  });

  // In the next two tests a view-date timer that fires after destroy() raises an uncaught error,
  // which mocha reports against the running test.
  it('does not touch the destroyed picker after unmounting with an empty picker open', async () => {
    const { inputs, unmount } = renderRange(() => {});

    plugin(inputs.end).show();
    unmount();
    await flushTimers();
  });

  it('cancels the view-date timer of an empty picker closed just before unmounting', async () => {
    const { inputs, unmount } = renderRange(() => {});

    plugin(inputs.end).show();
    plugin(inputs.end).hide();
    unmount();
    await flushTimers();
  });

  it('reopens an empty picker at the month it was closed on', async () => {
    const inputs = {};
    const { unmount } = mount(<InputDatePicker onApply={() => {}} inputRef={(i) => (inputs.only = i)} />);
    const picker = plugin(inputs.only);

    picker.show();
    picker.viewDate(picker.viewDate().add(3, 'months'));
    const viewDate = picker.viewDate().format('YYYY-MM');
    picker.hide();
    await flushTimers();
    picker.show();

    assert.strictEqual(picker.viewDate().format('YYYY-MM'), viewDate);
    unmount();
  });
});
