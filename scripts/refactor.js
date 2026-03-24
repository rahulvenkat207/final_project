const { Project } = require('ts-morph');
const path = require('path');
const fs = require('fs');

async function run() {
  const project = new Project({
    tsConfigFilePath: "tsconfig.json",
  });

  const moves = [
    ['src/engine', 'src/core/engine'],
    ['src/events', 'src/core/events'],
    ['src/graph', 'src/core/graph'],
    ['src/history', 'src/core/history'],
    ['src/serializer', 'src/core/serializer'],
    ['src/store', 'src/core/store'],
    ['src/validator', 'src/core/validator'],
    
    ['src/renderer', 'src/ui/canvas'],
    ['src/modal', 'src/ui/modal'],
    ['src/component', 'src/ui/web-component'],
    
    ['src/types', 'src/shared/types'],
    ['src/utils', 'src/shared/utils'],
  ];

  if (!fs.existsSync('src/core')) fs.mkdirSync('src/core');
  if (!fs.existsSync('src/ui')) fs.mkdirSync('src/ui');
  if (!fs.existsSync('src/shared')) fs.mkdirSync('src/shared');

  for (const [oldPath, newPath] of moves) {
    const dir = project.getDirectory(path.resolve(oldPath));
    if (dir) {
      console.log(`Moving ${oldPath} to ${newPath}`);
      dir.move(path.resolve(newPath));
    } else {
      console.log(`Directory ${oldPath} not found.`);
    }
  }

  console.log('Saving changes and automatically updating imports...');
  project.saveSync();
  console.log('Done!');
}

run();
