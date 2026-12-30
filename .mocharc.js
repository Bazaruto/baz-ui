const config = {
  require: ['test/babel-register', 'test/setup-dom.js'],
  ui: 'bdd',
  reporter: 'spec',
  recursive: true,
  timeout: 5000,
  extension: ['js', 'ts', 'tsx'],
  spec: ['{src,test}/**/*-test.{js,ts,tsx}'],
};

module.exports = config;
