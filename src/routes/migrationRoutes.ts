import express, {Router} from 'express';
import addressController from '../controller/addressController';
import migrationController from '../controller/migrationController';

const router: Router = express.Router();

// old fleet_id from ZebraDB..fleet
router.post('/migration/fleet/:fleet_id', migrationController.migrationFleet);

export default router
