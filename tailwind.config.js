module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      screens: {
        // Taller screens get the larger title
        tall: { raw: '(min-height: 860px)' }
      }
    }
  },
  plugins: []
}
