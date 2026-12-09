// Example MDLD documents loaded as raw text
// Import all .md files from examples/demo/ as text using Vite's ?raw suffix

import minimal from '../examples/demo/minimal.md?raw';
import stepByStep from '../examples/demo/step-by-step.md?raw';
import journal from '../examples/demo/journal.md?raw';
import recipe from '../examples/demo/recipe.md?raw';
import project from '../examples/demo/project.md?raw';
import education from '../examples/demo/education.md?raw';
import research from '../examples/demo/research.md?raw';
import index from '../examples/demo/index.md?raw';
import walk from '../ontologies/walk.md?raw';

const examples = {
    minimal,
    stepByStep,
    journal,
    recipe,
    project,
    education,
    research,
    walk,
    index
};

export function loadExample(name) {
    return examples[name] || null;
}

export function getExampleNames() {
    return Object.keys(examples);
}

export default examples;
