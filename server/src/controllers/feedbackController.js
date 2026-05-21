const { RatingRecord, StoreEntity, UserAccount } = require('../models');
const { inspectScore } = require('../helpers/fieldChecker');

// Controller for handling store ratings and reviews

async function submitOrUpdateRating(req, res) {
  try {
    const { store_id, score } = req.body;
    const userId = req.identity.userId;

    // Validate score
    const scoreCheck = inspectScore(score);
    if (!scoreCheck.valid) {
      return res.status(400).json({
        success: false,
        message: scoreCheck.issue,
      });
    }

    // Verify the store exists
    const targetStore = await StoreEntity.findByPk(store_id);
    if (!targetStore) {
      return res.status(404).json({
        success: false,
        message: 'Target store not found.',
      });
    }

    // Check if user has already rated this store
    const existingRating = await RatingRecord.findOne({
      where: { user_id: userId, store_id: store_id },
    });

    if (existingRating) {
      // Update existing rating
      await existingRating.update({ score: parseInt(score, 10) });

      return res.status(200).json({
        success: true,
        message: 'Rating updated successfully.',
        data: existingRating,
      });
    } else {
      // Create new rating
      const newRating = await RatingRecord.create({
        user_id: userId,
        store_id: store_id,
        score: parseInt(score, 10),
      });

      return res.status(201).json({
        success: true,
        message: 'Rating submitted successfully.',
        data: newRating,
      });
    }
  } catch (ratingError) {
    console.error('[Feedback] Rating failed:', ratingError.message);
    return res.status(500).json({
      success: false,
      message: 'Rating could not be processed.',
    });
  }
}

async function getStoreRatingsForOwner(req, res) {
  try {
    const { storeId } = req.params;
    const ownerId = req.identity.userId;

    // Verify the requesting user owns this store
    const ownedStore = await StoreEntity.findOne({
      where: { id: storeId, owner_id: ownerId },
    });

    if (!ownedStore) {
      return res.status(403).json({
        success: false,
        message: 'You do not own this store or it does not exist.',
      });
    }

    const allRatings = await RatingRecord.findAll({
      where: { store_id: storeId },
      include: [
        {
          model: UserAccount,
          as: 'ratingAuthor',
          attributes: ['id', 'full_name', 'email_address'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    // Compute average
    let averageScore = null;
    if (allRatings.length > 0) {
      const total = allRatings.reduce((sum, r) => sum + r.score, 0);
      averageScore = parseFloat((total / allRatings.length).toFixed(2));
    }

    return res.status(200).json({
      success: true,
      data: {
        store: {
          id: ownedStore.id,
          store_name: ownedStore.store_name,
          average_rating: averageScore,
          total_ratings: allRatings.length,
        },
        ratings: allRatings,
      },
    });
  } catch (fetchError) {
    console.error('[Feedback] Owner ratings fetch failed:', fetchError.message);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve store ratings.',
    });
  }
}

async function getOwnerDashboard(req, res) {
  try {
    const ownerId = req.identity.userId;

    const ownedStore = await StoreEntity.findOne({
      where: { owner_id: ownerId },
      include: [
        {
          model: RatingRecord,
          as: 'receivedRatings',
          include: [
            {
              model: UserAccount,
              as: 'ratingAuthor',
              attributes: ['id', 'full_name', 'email_address'],
            },
          ],
        },
      ],
    });

    if (!ownedStore) {
      return res.status(404).json({
        success: false,
        message: 'No store found associated with your account.',
      });
    }

    const storeData = ownedStore.toJSON();
    const ratings = storeData.receivedRatings || [];

    let averageScore = null;
    if (ratings.length > 0) {
      const total = ratings.reduce((sum, r) => sum + r.score, 0);
      averageScore = parseFloat((total / ratings.length).toFixed(2));
    }

    return res.status(200).json({
      success: true,
      data: {
        store: {
          id: storeData.id,
          store_name: storeData.store_name,
          email_contact: storeData.email_contact,
          street_address: storeData.street_address,
          average_rating: averageScore,
          total_ratings: ratings.length,
        },
        ratings: ratings.map((r) => ({
          id: r.id,
          score: r.score,
          submitted_by: r.ratingAuthor,
          submitted_at: r.created_at,
        })),
      },
    });
  } catch (dashError) {
    console.error('[Feedback] Owner dashboard failed:', dashError.message);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve owner dashboard.',
    });
  }
}

module.exports = {
  submitOrUpdateRating,
  getStoreRatingsForOwner,
  getOwnerDashboard,
};
