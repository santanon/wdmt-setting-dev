"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sumVehicleCount = exports.organizeTree = exports.restructFleet = void 0;
// re-structure fleet (connect parent_id when disappear)
function restructFleet(fleet, input) {
    let cap = fleet[fleet.length - 1].fleet_id;
    let array = new Array(cap).fill(null);
    for (let i = 0; i < fleet.length; i++) {
        let index = fleet[i].fleet_id - 1;
        array[index] = fleet[i];
    }
    let b = input.map(item => item.fleet_id);
    let output = [];
    for (let i = 0; i < input.length; i++) {
        let index = input[i].fleet_id - 1;
        let parent_target = array[index].parent_fleet_id;
        while (1) {
            if (parent_target === null || array[parent_target - 1] === null) {
                output.push({
                    fleet_id: input[i].fleet_id,
                    fleet_name: array[index].fleet_name,
                    vehicle_count: array[index].vehicle_count,
                    parent_fleet_id: null
                });
                break;
            }
            if (b.includes(parent_target)) {
                output.push({
                    fleet_id: input[i].fleet_id,
                    fleet_name: array[index].fleet_name,
                    vehicle_count: array[index].vehicle_count,
                    parent_fleet_id: parent_target
                });
                break;
            }
            parent_target = array[parent_target - 1].parent_fleet_id;
        }
    }
    output.sort((a, b) => {
        return b.fleet_id - a.fleet_id;
    });
    output = sumVehicleCount(output);
    output = organizeTree(output, 'fleet_id', 'parent_fleet_id');
    return output;
}
exports.restructFleet = restructFleet;
// format data = [{id, parent_id}] to structer Tree
function organizeTree(data, idKey, parentKey) {
    let idMap = {};
    let tree = [];
    data.forEach((node) => {
        idMap[node[idKey]] = Object.assign(Object.assign({}, node), { children: [] });
    });
    data.forEach((node) => {
        if (node[parentKey] !== null && idMap[node[parentKey]]) {
            idMap[node[parentKey]].children.push(idMap[node[idKey]]);
        }
        else {
            node[parentKey] = null;
            tree.push(idMap[node[idKey]]);
        }
    });
    for (let i = 0; i < tree.length; i++) {
        tree[i]["RowNum"] = i + 1;
    }
    return tree;
}
exports.organizeTree = organizeTree;
function sumVehicleCount(data) {
    let tempFleet = {};
    data.forEach(fleet => {
        tempFleet[fleet.fleet_id] = {
            fleet_id: fleet.fleet_id,
            vehicle_count: fleet.vehicle_count,
            parent_fleet_id: fleet.parent_fleet_id,
            total_vehicle_count: 0,
        };
    });
    data.forEach(fleet => {
        let parentId = fleet.parent_fleet_id;
        while (parentId !== null && tempFleet[parentId] !== undefined) {
            tempFleet[parentId].total_vehicle_count += fleet.vehicle_count;
            parentId = tempFleet[parentId].parent_fleet_id;
        }
    });
    data.forEach(fleet => {
        fleet.total_vehicle_count = tempFleet[fleet.fleet_id].total_vehicle_count + fleet.vehicle_count;
    });
    return data;
}
exports.sumVehicleCount = sumVehicleCount;
