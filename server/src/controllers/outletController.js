const { Op } = require('sequelize');
const { StoreEntity, RatingRecord, UserAccount } = require('../models');
const { sequelizeBridge } = require('../config/dbBridge');

// Controller for handling store operations

async function listAllOutlets(req, res) {
  try {
    const {
      search_name,
      search_address,
      sort_field = 'store_name',
      sort_order = 'ASC',
    } = req.query;

    const whereClause = {};

    if (search_name) {
      whereClause.store_name = { [Op.iLike]: `%${search_name}%` };
    }
    if (search_address) {
      whereClause.street_address = { [Op.iLike]: `%${search_address}%` };
    }

    const allowedSortFields = ['store_name', 'email_contact', 'street_address', 'created_at'];
    const sanitizedField = allowedSortFields.includes(sort_field) ? sort_field : 'store_name';
    const sanitizedOrder = sort_order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const outlets = await StoreEntity.findAll({
      where: whereClause,
      order: [[sanitizedField, sanitizedOrder]],
      include: [
        {
          model: RatingRecord,
          as: 'receivedRatings',
          attributes: ['score', 'user_id'],
        },
      ],
    });

    // Compute average rating for each outlet and attach user's rating if logged in
    const enrichedOutlets = outlets.map((outlet) => {
      const outletData = outlet.toJSON();
      const allRatings = outletData.receivedRatings || [];

      let overallRating = null;
      if (allRatings.length > 0) {
        const total = allRatings.reduce((sum, r) => sum + r.score, 0);
        overallRating = parseFloat((total / allRatings.length).toFixed(2));
      }

      // Find current user's rating if available
      let myRating = null;
      if (req.identity) {
        const mine = allRatings.find((r) => r.user_id === req.identity.userId);
        if (mine) {
          myRating = mine.score;
        }
      }

      return {
        id: outletData.id,
        store_name: outletData.store_name,
        email_contact: outletData.email_contact,
        street_address: outletData.street_address,
        owner_id: outletData.owner_id,
        overall_rating: overallRating,
        total_ratings: allRatings.length,
        my_rating: myRating,
        created_at: outletData.created_at,
      };
    });

    return res.status(200).json({
      success: true,
      data: enrichedOutlets,
      count: enrichedOutlets.length,
    });
  } catch (listError) {
    console.error('[Outlet] Listing failed:', listError.message);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve store listings.',
    });
  }
}

async function createOutlet(req, res) {
  try {
    const { store_name, email_contact, street_address, owner_email } = req.body;

    let ownerId = null;

    // If an owner email is provided, find or create the owner account
    if (owner_email) {
      const ownerAccount = await UserAccount.findOne({
        where: { email_address: owner_email.trim().toLowerCase() },
      });

      if (!ownerAccount) {
        return res.status(404).json({
          success: false,
          message: 'Owner email not found. Create the owner account first.',
        });
      }

      if (ownerAccount.account_role !== 'OWNER') {
        return res.status(400).json({
          success: false,
          message: 'The specified user does not have the OWNER role.',
        });
      }

      ownerId = ownerAccount.id;
    }

    const newOutlet = await StoreEntity.create({
      store_name: store_name.trim(),
      email_contact: email_contact.trim().toLowerCase(),
      street_address: street_address.trim(),
      owner_id: ownerId,
    });

    return res.status(201).json({
      success: true,
      message: 'Store created successfully.',
      data: newOutlet,
    });
  } catch (createError) {
    console.error('[Outlet] Creation failed:', createError.message);
    return res.status(500).json({
      success: false,
      message: 'Store creation could not be completed.',
    });
  }
}

async function getOutletDetails(req, res) {
  try {
    const { outletId } = req.params;

    const outlet = await StoreEntity.findByPk(outletId, {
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
        {
          model: UserAccount,
          as: 'storeOwner',
          attributes: ['id', 'full_name', 'email_address'],
        },
      ],
    });

    if (!outlet) {
      return res.status(404).json({
        success: false,
        message: 'Store not found.',
      });
    }

    const outletData = outlet.toJSON();
    const allRatings = outletData.receivedRatings || [];

    let overallRating = null;
    if (allRatings.length > 0) {
      const total = allRatings.reduce((sum, r) => sum + r.score, 0);
      overallRating = parseFloat((total / allRatings.length).toFixed(2));
    }

    return res.status(200).json({
      success: true,
      data: {
        ...outletData,
        overall_rating: overallRating,
        total_ratings: allRatings.length,
      },
    });
  } catch (detailsError) {
    console.error('[Outlet] Details failed:', detailsError.message);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve store details.',
    });
  }
}

module.exports = {
  listAllOutlets,
  createOutlet,
  getOutletDetails,
};
