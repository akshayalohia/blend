/* eslint-disable */
const fs = require('fs');
const mkdirp = require('mkdirp');
const svgstore = require('svgstore');
const svgDir = './src/svg';

function getFileList(dir) {
  const targetDir = `${svgDir}/${dir}`;
  const sprites = svgstore();
  fs.readdir(targetDir, (err, files) => {
    if (!files) return;
    files.forEach((file) => {
      if (file.match(/^\./)) return;
      const id = `${dir}-${file.replace(/\.svg$/, '')}`;
      const svg = fs.readFileSync(`${targetDir}/${file}`);
      sprites.add(id, svg);
    });
    // svgstore returns a Cheerio-like object; convert to string before writing
    fs.writeFileSync(`./dist/svg/${dir}.svg`, sprites.toString());
  });
}

// Ensure output directory exists, then always generate sprites
mkdirp('./dist/svg').then(() => {
  fs.readdir(svgDir, (err, dirs) => {
    if (err || !dirs) return;
    dirs.forEach((dir) => {
      getFileList(dir);
    });
  });
});
