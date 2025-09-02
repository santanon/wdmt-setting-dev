interface DesignFleet {
    fleet_id: number,
    fleet_name: string,
    vehicle_count: number,
    parent_fleet_id: number,
    total_vehicle_count?: number,
}

interface DesignInput {
    fleet_id: number,
    profile_id?: number,
}

// re-structure fleet (connect parent_id when disappear)
export function restructFleet(fleet: DesignFleet[], input: DesignInput[]) {
    let cap = fleet[fleet.length - 1].fleet_id
    let array = new Array(cap).fill(null)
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
                })
                break;
            }
            if (b.includes(parent_target)) {
                output.push({
                    fleet_id: input[i].fleet_id,
                    fleet_name: array[index].fleet_name,
                    vehicle_count: array[index].vehicle_count,
                    parent_fleet_id: parent_target
                })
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

// format data = [{id, parent_id}] to structer Tree
export function organizeTree(data: any[], idKey: string, parentKey: string) {
    let idMap: any = {};
    let tree: any = [];

    data.forEach((node: any) => {
        idMap[node[idKey]] = { ...node, children: [] };
    });

    data.forEach((node: any) => {
        if (node[parentKey] !== null && idMap[node[parentKey]]) {
            idMap[node[parentKey]].children.push(idMap[node[idKey]]);
        } else {
            node[parentKey] = null;
            tree.push(idMap[node[idKey]]);
        }
    });

    for (let i = 0; i < tree.length; i++) {
        tree[i]["RowNum"] = i + 1;
    }

    return tree;
}

export function sumVehicleCount(data: DesignFleet[]) {
    let tempFleet: any = {};

    data.forEach(fleet => {
        tempFleet[fleet.fleet_id] = {
            fleet_id: fleet.fleet_id,
            vehicle_count: fleet.vehicle_count,
            parent_fleet_id: fleet.parent_fleet_id,
            total_vehicle_count: 0,
        }
    })

    data.forEach(fleet => {
        let parentId = fleet.parent_fleet_id;
        while (parentId !== null && tempFleet[parentId] !== undefined) {
            tempFleet[parentId].total_vehicle_count += fleet.vehicle_count;
            parentId = tempFleet[parentId].parent_fleet_id;
        }
    })

    data.forEach(fleet => {
        fleet.total_vehicle_count = tempFleet[fleet.fleet_id].total_vehicle_count + fleet.vehicle_count;
    });

    return data;
}