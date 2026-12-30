import PropTypes from "prop-types";
import React from "react";
import _ from "lodash";
import dayjs from "dayjs";
import { DateFormat } from "../constants/DateFormat";
import $ from "jquery";
import "../libs/bootstrap-datetimepicker.min";

const { YEAR_MONTH_DAY_TIME, YEAR_MONTH_DAY } = DateFormat;

const propTypes = {
  id: PropTypes.string,
  startDate: PropTypes.string,
  minDate: PropTypes.string,
  maxDate: PropTypes.string,
  onApply: PropTypes.func.isRequired,
  className: PropTypes.string,
  identifier: PropTypes.string,
  showTimePicker: PropTypes.bool,
  viewMode: PropTypes.string,
  sideBySide: PropTypes.bool,
  disabled: PropTypes.bool,
  daysOfWeekDisabled: PropTypes.array,
  displayFormat: PropTypes.string,
};

const defaultProps = {
  startDate: "",
  className: "datepicker--input",
  viewMode: "days",
  sideBySide: true,
  displayFormat: YEAR_MONTH_DAY,
};

export function openAtDate(input, date) {
  setProperty($(input), "viewDate", date);
  input.focus();
}

function setProperty($picker, property, value) {
  return $picker.data("DateTimePicker")[property](value);
}

export default class InputDatePicker extends React.Component {
  componentDidMount() {
    const {
      showTimePicker,
      startDate,
      viewMode,
      sideBySide,
      minDate,
      maxDate,
      daysOfWeekDisabled,
      displayFormat,
    } = this.props;
    const format = showTimePicker ? YEAR_MONTH_DAY_TIME : displayFormat;
    const $picker = $(this.picker).datetimepicker({
      format,
      defaultDate: startDate,
      useCurrent: false, // If we have no initial value, we keep the input blank
      keyBinds: null,
      sideBySide,
      viewMode,
    });

    if (minDate) {
      setProperty($picker, "minDate", minDate);
    }

    if (maxDate) {
      setProperty($picker, "maxDate", maxDate);
    }

    if (daysOfWeekDisabled) {
      setProperty($picker, "daysOfWeekDisabled", daysOfWeekDisabled);
    }

    // Only apply date when we hide the picker
    $picker.on("dp.hide.inputDatePicker", () => {
      if (_.isEmpty($picker.val())) {
        // Revert back if we have a date set
        if (this.props.startDate) {
          setProperty($picker, "date", this.props.startDate);
        } else {
          // Blank state UX: Hack to open up the picker at the same place it was last closed
          const currentViewDate = $picker.data("DateTimePicker").viewDate();
          this.viewDateTimer = setTimeout(
            () => setProperty($picker, "viewDate", currentViewDate),
            0
          );
        }
        return;
      }
      const storageFormat = showTimePicker ? YEAR_MONTH_DAY_TIME : YEAR_MONTH_DAY;
      const newValue = dayjs($picker.val(), format).format(storageFormat);
      if (newValue !== this.props.startDate) {
        this.props.onApply(newValue);
      }
    });

    // Key bindings are turned off, so we can determine our custom behaviour
    $picker.on("keyup", (e) => {
      // Do nothing if arrow keys are being used
      if (e.which >= 37 && e.which <= 40) {
        return;
      }
      // Set date and hide picker on enter
      if (e.which === 13) {
        const dropDown = $picker.data("DateTimePicker");
        dropDown.date($picker.val());
        dropDown.hide();
        // If the date is strictly valid as we type, then set date and keep cursor position
      } else if (dayjs($picker.val(), format, true).isValid()) {
        const start = $picker[0].selectionStart;
        const end = $picker[0].selectionEnd;

        setProperty($picker, "date", $picker.val());
        $picker[0].setSelectionRange(start, end);
        this.props.onApply(dayjs($picker.val(), format).format(showTimePicker ? YEAR_MONTH_DAY_TIME : YEAR_MONTH_DAY));
      }
    });
  }

  componentDidUpdate(prevProps) {
    const $picker = $(this.picker);
    if (prevProps.minDate !== this.props.minDate) {
      setProperty($picker, "minDate", this.props.minDate);
    }
    if (prevProps.maxDate !== this.props.maxDate) {
      setProperty($picker, "maxDate", this.props.maxDate);
    }
    // Apply the new date last as the min/max date could have changed as well
    if (prevProps.startDate !== this.props.startDate) {
      const { showTimePicker, displayFormat } = this.props;
      const format = showTimePicker ? YEAR_MONTH_DAY_TIME : displayFormat;
      const currentValue = dayjs($picker.val(), format).format(showTimePicker ? YEAR_MONTH_DAY_TIME : YEAR_MONTH_DAY);
      if (currentValue !== this.props.startDate) {
        setProperty($picker, "date", this.props.startDate || null);
      }
    }
  }

  componentWillUnmount() {
    // destroy() hides an open picker, which would otherwise apply the date through dp.hide
    $(this.picker).off(".inputDatePicker").data("DateTimePicker").destroy();
    clearTimeout(this.viewDateTimer);
  }

  handleRef = (ref) => {
    this.picker = ref;
    const { inputRef } = this.props;
    if (inputRef) {
      inputRef(ref);
    }
  };

  handleCalendarClick = () => this.picker.focus();

  render() {
    return (
      <span className="date-time-input-container">
        <input
          id={this.props.id}
          aria-label={this.props["aria-label"]}
          aria-describedby={this.props["aria-describedby"]}
          aria-errormessage={this.props["aria-errormessage"]}
          aria-invalid={this.props["aria-invalid"]}
          data-identifier={
            this.props["data-identifier"] || this.props.dataIdentifier
          }
          ref={this.handleRef}
          type="text"
          className="form-control"
          name={this.props.identifier}
          disabled={this.props.disabled}
          required={this.props.required}
          placeholder={this.props.placeholder}
          autoComplete="off"
        />

        <span onClick={this.handleCalendarClick} className="icon-container">
          <span className="icon-calendar" />
        </span>
      </span>
    );
  }
}

InputDatePicker.propTypes = propTypes;
InputDatePicker.defaultProps = defaultProps;
