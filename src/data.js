import yaml from 'js-yaml';

import layersRaw from '../data/layers.yaml?raw';
import entitiesRaw from '../data/entities.yaml?raw';
import relationshipsRaw from '../data/relationships.yaml?raw';
import relationshipTypesRaw from '../data/relationship-types.yaml?raw';

let dataError = null;

let layers = [];
let entities = [];
let relationships = [];
let relationshipTypes = [];

try {
  layers = yaml.load(layersRaw) ?? [];
  entities = yaml.load(entitiesRaw) ?? [];
  relationships = yaml.load(relationshipsRaw) ?? [];
  relationshipTypes = yaml.load(relationshipTypesRaw) ?? [];
} catch (error) {
  dataError = error instanceof Error ? error : new Error(String(error));
}

const entityMap = new Map(entities.map((entity) => [entity.id, entity]));
const relationshipTypeMap = new Map(
  relationshipTypes.map((relationshipType) => [relationshipType.id, relationshipType]),
);

const actorGroups = entities
  .filter((entity) => entity.entity_type === 'actor-group')
  .sort((a, b) => a.name.localeCompare(b.name));

const layersWithEntities = layers
  .slice()
  .sort((a, b) => a.order - b.order)
  .map((layer) => ({
    ...layer,
    entities: entities
      .filter((entity) => entity.layer === layer.id)
      .sort((a, b) => a.name.localeCompare(b.name)),
  }));

function getConnectedRelationships(entityId) {
  return relationships
    .filter((relationship) => relationship.source === entityId || relationship.target === entityId)
    .map((relationship) => ({
      ...relationship,
      typeMeta: relationshipTypeMap.get(relationship.type),
      sourceEntity: entityMap.get(relationship.source),
      targetEntity: entityMap.get(relationship.target),
    }));
}

export {
  actorGroups,
  dataError,
  entities,
  entityMap,
  getConnectedRelationships,
  layersWithEntities,
  relationshipTypeMap,
  relationships,
};
