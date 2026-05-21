const { UserAccount, StoreEntity, RatingRecord } = require('../models');
const { sequelizeBridge } = require('../config/dbBridge');

// Controller for handling admin dashboard stats and users list

async function getDashboardSnapshot(req, res) {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      UserAccount.count(),
      StoreEntity.count(),
      RatingRecord.count(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        total_users: totalUsers,
        total_stores: totalStores,
        total_ratings: totalRatings,
      },
    });
  } catch (snapshotError) {
    console.error('[Platform] Snapshot failed:', snapshotError.message);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve dashboard data.',
    });
  }
}

async function listAllPeople(req, res) {
  try {
    const {
      search_name,
      search_email,
      search_address,
      search_role,
      sort_field = 'full_name',
      sort_order = 'ASC',
    } = req.query;

    const whereClause = {};
    const { Op } = require('sequelize');

    if (search_name) {
      whereClause.full_name = { [Op.iLike]: `%${search_name}%` };
    }
    if (search_email) {
      whereClause.email_address = { [Op.iLike]: `%${search_email}%` };
    }
    if (search_address) {
      whereClause.street_address = { [Op.iLike]: `%${search_address}%` };
    }
    if (search_role) {
      whereClause.account_role = search_role.toUpperCase();
    }

    const allowedSortFields = ['full_name', 'email_address', 'street_address', 'account_role', 'created_at'];
    const sanitizedField = allowedSortFields.includes(sort_field) ? sort_field : 'full_name';
    const sanitizedOrder = sort_order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const people = await UserAccount.findAll({
      where: whereClause,
      attributes: { exclude: ['hashed_password'] },
      order: [[sanitizedField, sanitizedOrder]],
    });

    return res.status(200).json({
      success: true,
      data: people,
      count: people.length,
    });
  } catch (listError) {
    console.error('[Platform] People list failed:', listError.message);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve users list.',
    });
  }
}

async function getPersonDetails(req, res) {
  try {
    const { personId } = req.params;

    const person = await UserAccount.findByPk(personId, {
      attributes: { exclude: ['hashed_password'] },
      include: [
        {
          model: StoreEntity,
          as: 'ownedStore',
          required: false,
          include: [
            {
              model: RatingRecord,
              as: 'receivedRatings',
              attributes: ['score'],
            },
          ],
        },
      ],
    });

    if (!person) {
      return res.status(404).json({
        success: false,
        message: 'Person not found.',
      });
    }

    const responseData = person.toJSON();

    // If this person is a store owner, compute their average rating
    if (responseData.account_role === 'OWNER' && responseData.ownedStore) {
      const ratings = responseData.ownedStore.receivedRatings || [];
      if (ratings.length > 0) {
        const totalScore = ratings.reduce((acc, r) => acc + r.score, 0);
        responseData.ownedStore.average_rating = parseFloat(
          (totalScore / ratings.length).toFixed(2)
        );
      } else {
        responseData.ownedStore.average_rating = null;
      }
    }

    return res.status(200).json({
      success: true,
      data: responseData,
    });
  } catch (detailsError) {
    console.error('[Platform] Person details failed:', detailsError.message);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve person details.',
    });
  }
}

async function createPerson(req, res) {
  try {
    const { full_name, email_address, password, street_address, account_role } = req.body;
    const bcrypt = require('bcryptjs');

    const existingUser = await UserAccount.findOne({
      where: { email_address: email_address.trim().toLowerCase() },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const hashedPw = await bcrypt.hash(password, 12);

    const newPerson = await UserAccount.create({
      full_name: full_name.trim(),
      email_address: email_address.trim().toLowerCase(),
      hashed_password: hashedPw,
      street_address: street_address.trim(),
      account_role: account_role,
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: {
        id: newPerson.id,
        full_name: newPerson.full_name,
        email_address: newPerson.email_address,
        street_address: newPerson.street_address,
        account_role: newPerson.account_role,
      },
    });
  } catch (createError) {
    console.error('[Platform] Person creation failed:', createError.message);
    return res.status(500).json({
      success: false,
      message: 'User creation could not be completed.',
    });
  }
}

module.exports = {
  getDashboardSnapshot,
  listAllPeople,
  getPersonDetails,
  createPerson,
};
