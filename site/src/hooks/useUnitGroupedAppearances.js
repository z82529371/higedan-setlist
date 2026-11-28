import { useState, useMemo, useEffect } from "react";
import { CATEGORY_ORDER } from "../lib/constants.js";

/**
 * Shared category-tab, unit-grouping, and collapsible-group state machine
 * for SongSlip and VenueSlip appearance lists.
 */
export function useUnitGroupedAppearances({
  items,
  entityKey,
  resetTypeOnEntityChange = false,
  collapseThreshold = 2,
  expandAllThreshold = collapseThreshold,
  groupByMapSortByDate = false,
  customFilter = null,
}) {
  const typeCounts = useMemo(() => {
    const counts = new Map();
    for (const app of items) {
      const type = app.unitType || "其他";
      counts.set(type, (counts.get(type) || 0) + 1);
    }
    return counts;
  }, [items]);

  const availableTypes = useMemo(() => {
    const types = CATEGORY_ORDER.filter((type) => typeCounts.has(type));
    for (const type of typeCounts.keys()) {
      if (!types.includes(type)) types.push(type);
    }
    return types;
  }, [typeCounts]);

  const [selectedType, setSelectedType] = useState(() => availableTypes[0] ?? "巡演專場");

  useEffect(() => {
    if (resetTypeOnEntityChange && availableTypes.length > 0) {
      setSelectedType(availableTypes[0]);
    }
  }, [entityKey, resetTypeOnEntityChange]);

  useEffect(() => {
    if (availableTypes.length > 0 && !availableTypes.includes(selectedType)) {
      setSelectedType(availableTypes[0]);
    }
  }, [availableTypes, selectedType]);

  const effectiveType = availableTypes.includes(selectedType)
    ? selectedType
    : availableTypes[0];

  const filteredItems = useMemo(() => {
    if (customFilter) {
      return items.filter(customFilter);
    }
    if (!effectiveType) return items;
    return items.filter((app) => (app.unitType || "其他") === effectiveType);
  }, [items, effectiveType, customFilter]);

  const groupedByUnit = useMemo(() => {
    if (groupByMapSortByDate) {
      const groupMap = new Map();
      for (const app of filteredItems) {
        if (!groupMap.has(app.unitId)) {
          groupMap.set(app.unitId, {
            unitId: app.unitId,
            unitTitle: app.unitTitle,
            unitType: app.unitType,
            earliestDate: app.show?.date ?? "9999-12-31",
            items: [],
          });
        }
        groupMap.get(app.unitId).items.push(app);
      }
      return Array.from(groupMap.values()).sort((a, b) =>
        b.earliestDate.localeCompare(a.earliestDate)
      );
    }

    const groups = [];
    let current = null;
    for (const app of filteredItems) {
      if (!current || current.unitId !== app.unitId) {
        current = {
          unitId: app.unitId,
          unitTitle: app.unitTitle,
          unitType: app.unitType,
          items: [],
        };
        groups.push(current);
      }
      current.items.push(app);
    }
    return groups;
  }, [filteredItems, groupByMapSortByDate]);

  const [collapsedMap, setCollapsedMap] = useState(() => new Map());

  useEffect(() => {
    const initial = new Map();
    groupedByUnit.forEach((group) => {
      if (group.items.length > collapseThreshold) {
        initial.set(group.unitId, true);
      }
    });
    setCollapsedMap(initial);
  }, [entityKey, effectiveType, groupedByUnit, collapseThreshold]);

  const toggleUnit = (unitId) => {
    setCollapsedMap((prev) => new Map(prev).set(unitId, !prev.get(unitId)));
  };

  const expandAll = () => {
    setCollapsedMap((prev) => {
      const next = new Map(prev);
      for (const group of groupedByUnit) {
        if (group.items.length > expandAllThreshold) next.set(group.unitId, false);
      }
      return next;
    });
  };

  const collapseAll = () => {
    setCollapsedMap((prev) => {
      const next = new Map(prev);
      for (const group of groupedByUnit) {
        if (group.items.length > expandAllThreshold) next.set(group.unitId, true);
      }
      return next;
    });
  };

  const hasCollapsible = groupedByUnit.some(
    (group) => group.items.length > expandAllThreshold
  );

  return {
    typeCounts,
    availableTypes,
    selectedType,
    setSelectedType,
    effectiveType,
    filteredItems,
    groupedByUnit,
    collapsedMap,
    toggleUnit,
    expandAll,
    collapseAll,
    hasCollapsible,
  };
}
