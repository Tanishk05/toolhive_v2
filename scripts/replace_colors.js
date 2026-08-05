const fs = require('fs');
const path = require('path');

const walkSync = function (dir, filelist) {
  let files = fs.readdirSync(dir);
  filelist = filelist || [];
  files.forEach(function (file) {
    if (fs.statSync(path.join(dir, file)).isDirectory()) {
      filelist = walkSync(path.join(dir, file), filelist);
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        filelist.push(path.join(dir, file));
      }
    }
  });
  return filelist;
};

const replacements = [
  { regex: /bg-white\/(\d+)/g, replace: 'bg-foreground/$1' },
  { regex: /border-white\/(\d+)/g, replace: 'border-foreground/$1' },
  { regex: /text-white\/(\d+)/g, replace: 'text-foreground/$1' },
  { regex: /text-white(?!(\/|-))/g, replace: 'text-foreground' },
  { regex: /border-white(?!(\/|-))/g, replace: 'border-foreground' },
  { regex: /bg-white(?!(\/|-))/g, replace: 'bg-foreground' },
  { regex: /bg-\[\#0A0A0A\]/g, replace: 'bg-surface-elevated' },
  { regex: /bg-\[\#050505\]/g, replace: 'bg-surface' },
  { regex: /bg-\[\#111\]/g, replace: 'bg-surface' },
  { regex: /bg-black(?!\/)/g, replace: 'bg-background' },
  { regex: /bg-black\/(\d+)/g, replace: 'bg-background/$1' },
  { regex: /bg-zinc-950/g, replace: 'bg-background' },
  { regex: /bg-zinc-900/g, replace: 'bg-surface-elevated' },
  { regex: /bg-zinc-800/g, replace: 'bg-surface' },
  { regex: /border-zinc-950/g, replace: 'border-border' },
  { regex: /border-zinc-900/g, replace: 'border-border' },
  { regex: /border-zinc-800/g, replace: 'border-border' },
  { regex: /border-zinc-700/g, replace: 'border-border' },
  { regex: /text-zinc-300/g, replace: 'text-muted-foreground' },
  { regex: /text-zinc-400/g, replace: 'text-muted-foreground' },
  { regex: /text-zinc-500/g, replace: 'text-muted-foreground' },
  { regex: /text-black(?!\/)/g, replace: 'text-background' },
];

const files = walkSync(path.join('/home/tanishk/Projects/Websites/toolhive_v2/src'), []);

let totalReplacements = 0;

files.forEach((file) => {
  let content = fs.readFileSync(file, 'utf8');
  let newContent = content;

  replacements.forEach((r) => {
    newContent = newContent.replace(r.regex, r.replace);
  });

  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    totalReplacements++;
    console.log(`Updated ${file}`);
  }
});

console.log(`Total files updated: ${totalReplacements}`);
