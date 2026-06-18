import { Router } from 'express';
import * as tripController from '../controllers/tripController.js';
import { authenticateToken, authorizeUser } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticateToken, authorizeUser, tripController.createTrip);
router.get('/', authenticateToken, authorizeUser, tripController.getMyTrips);
router.get('/:tripId', authenticateToken, authorizeUser, tripController.getTripById);
router.patch('/:tripId/itinerary', authenticateToken, authorizeUser, tripController.updateItinerary);
router.post('/:tripId/activity', authenticateToken, authorizeUser, tripController.addActivity);
router.patch('/:tripId/activity', authenticateToken, authorizeUser, tripController.updateActivity);
router.delete('/:tripId/activity', authenticateToken, authorizeUser, tripController.removeActivity);
router.delete('/:tripId', authenticateToken, authorizeUser, tripController.deleteTrip);

export default router;
