import { defineConfig } from 'allure';

export default defineConfig({
  name: 'OrangeHRM Automation',
  output: './allure-report',
  plugins: {
    awesome: {
      options: {
        singleFile: false,
        reportLanguage: 'en',
        groupBy: ['parentSuite', 'suite', 'subSuite'],
      },
    },
  },
});
