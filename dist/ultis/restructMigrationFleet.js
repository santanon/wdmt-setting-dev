"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.restructMigrationFleet = void 0;
function restructMigrationFleet(fleetBody, latest_fleet_id, fleetData) {
    for (let i = 0; i < fleetBody.length; i++) {
        let fleetNode = fleetData.find((e) => e.ref_fleet_id === fleetBody[i].old_fleet_id) || null;
        if (fleetNode) {
            fleetBody[i]["fleet_id"] = fleetNode.fleet_id;
        }
        else {
            fleetBody[i]["fleet_id"] = latest_fleet_id + i + 1;
        }
    }
    for (let j = 0; j < fleetBody.length; j++) {
        let old_parent_fleet = fleetBody[j].old_parent_fleet;
        let parent_node = fleetBody.find((e) => e.old_fleet_id === old_parent_fleet) || null;
        if (parent_node === null) {
            let fleetNode = fleetData.find((e) => e.ref_fleet_id === fleetBody[j].old_parent_fleet) || null;
            if (fleetNode) {
                fleetBody[j]["parent_fleet_id"] = fleetNode.fleet_id;
            }
            else {
                fleetBody[j]["parent_fleet_id"] = null;
            }
        }
        else {
            fleetBody[j]["parent_fleet_id"] = parent_node.fleet_id;
        }
    }
    return fleetBody;
}
exports.restructMigrationFleet = restructMigrationFleet;
