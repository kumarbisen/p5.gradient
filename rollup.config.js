import terser from '@rollup/plugin-terser';

export default [
  {
    input: 'src/main.js',
    output: {
      file: 'dist/p5.gradient.min.js',
      format: 'iife',
      name: 'p5Gradient',
      plugins: [
        terser()
      ]
    }
  },
  {
    input: 'src/main.js',
    output: {
      file: 'dist/p5.gradient.esm.js',
      format: 'esm'
    }
  }
];