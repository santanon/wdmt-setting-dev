interface Node {
    fleet_id: number,
    fleet_name: string,
    vehicle_count: number,
    parent_fleet_id: number | null,
    children: Node[],
    RowNum?: number,
}

export function getRecursiveChild(node: any, fleet_id: number, filter: string) {
    if (node.fleet_name.toLowerCase().includes(filter.toLowerCase())) {
        return fleet_id;
    } else if (node.children.length === 0) {
        return -1;
    }

    for (let j = 0; j < node.children.length; j++) {
        let check: any = getRecursiveChild(node.children[j], fleet_id, filter)
        if (check === fleet_id) {
            return fleet_id
        }
    }
}

export function filterFleet(fleetTree: any, filter: string) {
    let array: any[] = [];
    for (let i = 0; i < fleetTree.length; i++) {
        let fleet_id = getRecursiveChild(fleetTree[i], fleetTree[i].fleet_id, filter)
        if (fleet_id !== -1) {
            array.push(fleet_id)
        }
    }

    fleetTree = fleetTree.filter((e: any) => array.includes(e.fleet_id))
    for (let i = 0; i < fleetTree.length; i++) {
        fleetTree[i]["RowNum"] = i + 1;
    }

    return fleetTree;
}
