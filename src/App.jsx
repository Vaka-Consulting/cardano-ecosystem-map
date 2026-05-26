import React, { useMemo, useState } from 'react';
import {
  actorGroups,
  dataError,
  entities,
  entityMap,
  getConnectedRelationships,
  layersWithEntities,
  relationships,
} from './data';

const actorFilterOptions = actorGroups.map((actor) => ({
  id: actor.id,
  name: actor.name,
}));

const entityTypeLabels = {
  blockchain: 'Blockchain',
  protocol: 'Protocol',
  'core-component': 'Core Component',
  'smart-contract-platform': 'Smart Contract Platform',
  'developer-tool': 'Developer Tool',
  'integration-service': 'Integration Service',
  wallet: 'Wallet',
  'asset-class': 'Asset Class',
  application: 'Application',
  organization: 'Organization',
  'actor-group': 'Actor Group',
  'ecosystem-program': 'Ecosystem Program',
  'governance-program': 'Governance Program',
};

function App() {
  const [selectedActor, setSelectedActor] = useState('all');
  const [selectedLayer, setSelectedLayer] = useState('all');
  const [selectedEntityId, setSelectedEntityId] = useState('cardano');
  const [relationshipOverlay, setRelationshipOverlay] = useState(true);

  const selectedEntity = entityMap.get(selectedEntityId) ?? entities[0];

  const filteredLayers = useMemo(() => {
    return layersWithEntities
      .filter((layer) => selectedLayer === 'all' || layer.id === selectedLayer)
      .map((layer) => {
        const filteredEntities = layer.entities.filter((entity) => {
          if (selectedActor === 'all') {
            return true;
          }

          return (
            entity.audience?.includes(selectedActor) ||
            relationships.some(
              (relationship) =>
                relationship.source === selectedActor && relationship.target === entity.id,
            ) ||
            relationships.some(
              (relationship) =>
                relationship.target === selectedActor && relationship.source === entity.id,
            )
          );
        });

        return {
          ...layer,
          entities: filteredEntities,
        };
      })
      .filter((layer) => layer.entities.length > 0 || selectedLayer !== 'all');
  }, [selectedActor, selectedLayer]);

  const selectedEntityRelationships = useMemo(
    () => getConnectedRelationships(selectedEntity?.id),
    [selectedEntity],
  );

  const highlightedEntityIds = useMemo(() => {
    if (!relationshipOverlay || !selectedEntity) {
      return new Set();
    }

    const ids = new Set([selectedEntity.id]);
    selectedEntityRelationships.forEach((relationship) => {
      ids.add(relationship.source);
      ids.add(relationship.target);
    });
    return ids;
  }, [relationshipOverlay, selectedEntity, selectedEntityRelationships]);

  if (dataError) {
    return (
      <div className="app-shell">
        <section className="error-state">
          <p className="eyebrow">Startup Error</p>
          <h1>The ecosystem data could not be loaded.</h1>
          <p>{dataError.message}</p>
        </section>
      </div>
    );
  }

  if (!entities.length) {
    return (
      <div className="app-shell">
        <section className="error-state">
          <p className="eyebrow">No Data</p>
          <h1>No ecosystem entities were loaded.</h1>
          <p>Check the YAML source files and reload the page.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Cardano Ecosystem Atlas</p>
          <h1>Explore the ecosystem by layer, actor, and relationship.</h1>
          <p className="hero-copy">
            Start from the full stack, narrow the view by audience, then click into any node to
            inspect who builds it, who uses it, and how it connects to the wider system.
          </p>
        </div>
        <div className="hero-card">
          <div className="metric">
            <span className="metric-label">Layers</span>
            <strong>{layersWithEntities.length}</strong>
          </div>
          <div className="metric">
            <span className="metric-label">Entities</span>
            <strong>{entities.length}</strong>
          </div>
          <div className="metric">
            <span className="metric-label">Relationships</span>
            <strong>{relationships.length}</strong>
          </div>
        </div>
      </header>

      <section className="toolbar">
        <label className="field">
          <span>Audience</span>
          <select value={selectedActor} onChange={(event) => setSelectedActor(event.target.value)}>
            <option value="all">All audiences</option>
            {actorFilterOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Layer</span>
          <select value={selectedLayer} onChange={(event) => setSelectedLayer(event.target.value)}>
            <option value="all">All layers</option>
            {layersWithEntities.map((layer) => (
              <option key={layer.id} value={layer.id}>
                {layer.name}
              </option>
            ))}
          </select>
        </label>

        <label className="toggle">
          <input
            type="checkbox"
            checked={relationshipOverlay}
            onChange={(event) => setRelationshipOverlay(event.target.checked)}
          />
          <span>Highlight selected relationships</span>
        </label>
      </section>

      <main className="workspace">
        <section className="map-panel" aria-label="Layered ecosystem map">
          {filteredLayers.map((layer) => (
            <article className="layer-card" key={layer.id}>
              <div className="layer-header">
                <div>
                  <p className="layer-order">Layer {layer.order}</p>
                  <h2>{layer.name}</h2>
                </div>
                <p className="layer-description">{layer.description}</p>
              </div>

              <div className="entity-grid">
                {layer.entities.map((entity) => {
                  const isSelected = entity.id === selectedEntity?.id;
                  const isHighlighted = highlightedEntityIds.has(entity.id);
                  const showMuted =
                    relationshipOverlay && selectedEntity && !isHighlighted && !isSelected;

                  return (
                    <button
                      key={entity.id}
                      className={[
                        'entity-card',
                        isSelected ? 'is-selected' : '',
                        isHighlighted ? 'is-highlighted' : '',
                        showMuted ? 'is-muted' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => setSelectedEntityId(entity.id)}
                      type="button"
                    >
                      <span className="entity-type">
                        {entityTypeLabels[entity.entity_type] ?? entity.entity_type}
                      </span>
                      <strong>{entity.name}</strong>
                      {entity.subtype ? <span className="entity-subtype">{entity.subtype}</span> : null}
                      <p>{entity.summary}</p>
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </section>

        <aside className="detail-panel">
          {selectedEntity ? (
            <>
              <div className="detail-header">
                <p className="eyebrow">Selected Node</p>
                <h2>{selectedEntity.name}</h2>
                <p>{selectedEntity.summary}</p>
              </div>

              <dl className="meta-grid">
                <div>
                  <dt>Type</dt>
                  <dd>{entityTypeLabels[selectedEntity.entity_type] ?? selectedEntity.entity_type}</dd>
                </div>
                <div>
                  <dt>Subtype</dt>
                  <dd>{selectedEntity.subtype ?? 'None yet'}</dd>
                </div>
                <div>
                  <dt>Layer</dt>
                  <dd>
                    {layersWithEntities.find((layer) => layer.id === selectedEntity.layer)?.name ??
                      selectedEntity.layer}
                  </dd>
                </div>
                <div>
                  <dt>Audience</dt>
                  <dd>{selectedEntity.audience?.length ? selectedEntity.audience.join(', ') : 'None listed'}</dd>
                </div>
              </dl>

              <div className="detail-block">
                <h3>Tags</h3>
                <div className="chip-row">
                  {selectedEntity.tags?.length ? (
                    selectedEntity.tags.map((tag) => (
                      <span className="chip" key={tag}>
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="muted">No tags yet</span>
                  )}
                </div>
              </div>

              <div className="detail-block">
                <h3>Relationships</h3>
                <ul className="relationship-list">
                  {selectedEntityRelationships.length ? (
                    selectedEntityRelationships.map((relationship, index) => {
                      const direction =
                        relationship.source === selectedEntity.id ? 'Outgoing' : 'Incoming';
                      const counterpart =
                        relationship.source === selectedEntity.id
                          ? relationship.targetEntity
                          : relationship.sourceEntity;

                      return (
                        <li key={`${relationship.type}-${index}`}>
                          <span className="relationship-direction">{direction}</span>
                          <strong>{relationship.type}</strong>
                          <span>{counterpart?.name ?? 'Unknown entity'}</span>
                        </li>
                      );
                    })
                  ) : (
                    <li className="muted">No relationships connected yet.</li>
                  )}
                </ul>
              </div>
            </>
          ) : null}
        </aside>
      </main>
    </div>
  );
}

export default App;
