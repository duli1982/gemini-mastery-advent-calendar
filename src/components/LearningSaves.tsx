import { automationRecipes } from '../content/automation';
import { useLearning } from '../lib/useLearning';
import type { Route } from '../lib/core';

export default function LearningSaves({ navigate }: { navigate: (r: Route) => void }) {
  const { learning, error, update } = useLearning();
  const hasDrafts = learning.drafts.length > 0;

  return (
    <section id="learning-saves" tabIndex={-1} className="learning-saves">
      <h2>{hasDrafts ? 'Recipes and local drafts' : 'Automation recipes'}</h2>
      {error && (
        <p className="workspace-error" role="status">
          {error}
        </p>
      )}
      <div className="workspace-columns">
        <section
          className={'workspace-section ' + (!learning.savedRecipes.length ? 'empty-saves' : '')}
          style={hasDrafts ? undefined : { gridColumn: '1 / -1' }}
        >
          <h3>Saved automation recipes</h3>
          {!learning.savedRecipes.length && <p>Save a recipe from the Automation Hub to keep it here.</p>}
          {learning.savedRecipes
            .slice()
            .reverse()
            .map((id) => {
              const recipe = automationRecipes.find((r) => r.id === id)!;
              return (
                <div className="workspace-item" key={id}>
                  <button
                    className="text-button"
                    onClick={() => navigate({ track: null, day: null, view: 'automation', recipe: id })}
                  >
                    {recipe.title}
                  </button>
                  <button
                    className="text-button"
                    aria-label={'Unsave recipe ' + recipe.title}
                    onClick={() =>
                      update((s) => ({ ...s, savedRecipes: s.savedRecipes.filter((x) => x !== id) }))
                    }
                  >
                    Unsave
                  </button>
                </div>
              );
            })}
          <button
            className="button secondary"
            onClick={() => navigate({ track: null, day: null, view: 'automation' })}
          >
            Browse automation recipes
          </button>
        </section>
        {hasDrafts && (
          <section className="workspace-section">
            <h3>Local contribution drafts</h3>
            {learning.drafts
              .slice()
              .reverse()
              .map((draft) => (
                <div className="workspace-item" key={draft.id}>
                  <button
                    className="text-button"
                    onClick={() => navigate({ track: null, day: null, view: 'community', draft: draft.id })}
                  >
                    {draft.title || 'Untitled local draft'}
                  </button>
                  <span className="draft-label">Local draft</span>
                </div>
              ))}
          </section>
        )}
      </div>
    </section>
  );
}
