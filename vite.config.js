export default {
  base: "./",
  build: {
    assetsInlineLimit: (file, content) =>
      file.endsWith(".webp") && !/[\\/]cover\.webp$/.test(file)
        ? false
        : content.length < 500000,
    target: "safari16",
    modulePreload: false,
  },
};
