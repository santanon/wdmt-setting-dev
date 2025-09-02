"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterFleet = exports.getRecursiveChild = void 0;
function getRecursiveChild(node, fleet_id, filter) {
    if (node.fleet_name.toLowerCase().includes(filter.toLowerCase())) {
        return fleet_id;
    }
    else if (node.children.length === 0) {
        return -1;
    }
    for (let j = 0; j < node.children.length; j++) {
        let check = getRecursiveChild(node.children[j], fleet_id, filter);
        if (check === fleet_id) {
            return fleet_id;
        }
    }
}
exports.getRecursiveChild = getRecursiveChild;
function filterFleet(fleetTree, filter) {
    let array = [];
    for (let i = 0; i < fleetTree.length; i++) {
        let fleet_id = getRecursiveChild(fleetTree[i], fleetTree[i].fleet_id, filter);
        if (fleet_id !== -1) {
            array.push(fleet_id);
        }
    }
    fleetTree = fleetTree.filter((e) => array.includes(e.fleet_id));
    for (let i = 0; i < fleetTree.length; i++) {
        fleetTree[i]["RowNum"] = i + 1;
    }
    return fleetTree;
}
exports.filterFleet = filterFleet;
