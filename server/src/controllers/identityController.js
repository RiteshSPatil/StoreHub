const bcrypt = require('bcryptjs');
const { UserAccount } = require('../models');
const { mintToken } = require('../helpers/tokenForge');

const SALT_ROUNDS = 12;

// Controller for user identity and profile actions

async function registerNewUser(req, res) {
  try {
    const { full_name, email_address, password, street_address } = req.body;

    const existingUser = await UserAccount.findOne({
      where: { email_address },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const hashedPw = await bcrypt.hash(password, SALT_ROUNDS);

    const freshUser = await UserAccount.create({
      full_name: full_name.trim(),
      email_address: email_address.trim().toLowerCase(),
      hashed_password: hashedPw,
      street_address: street_address.trim(),
      account_role: 'USER',
    });

    const token = mintToken(freshUser);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: {
        token,
        user: {
          id: freshUser.id,
          full_name: freshUser.full_name,
          email_address: freshUser.email_address,
          street_address: freshUser.street_address,
          account_role: freshUser.account_role,
        },
      },
    });
  } catch (registrationError) {
    console.error('[Identity] Registration failed:', registrationError.message);
    return res.status(500).json({
      success: false,
      message: 'Registration could not be completed.',
    });
  }
}

async function authenticateUser(req, res) {
  try {
    const { email_address, password } = req.body;

    const userRecord = await UserAccount.findOne({
      where: { email_address: email_address.trim().toLowerCase() },
    });

    if (!userRecord) {
      return res.status(401).json({
        success: false,
        message: 'No account found with the provided email.',
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      userRecord.hashed_password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password.',
      });
    }

    const token = mintToken(userRecord);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: {
          id: userRecord.id,
          full_name: userRecord.full_name,
          email_address: userRecord.email_address,
          street_address: userRecord.street_address,
          account_role: userRecord.account_role,
        },
      },
    });
  } catch (authError) {
    console.error('[Identity] Authentication failed:', authError.message);
    return res.status(500).json({
      success: false,
      message: 'Authentication could not be completed.',
    });
  }
}

async function updateCredential(req, res) {
  try {
    const { current_password, new_password } = req.body;
    const userId = req.identity.userId;

    const userRecord = await UserAccount.findByPk(userId);

    if (!userRecord) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    const currentMatches = await bcrypt.compare(
      current_password,
      userRecord.hashed_password
    );

    if (!currentMatches) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    const freshHash = await bcrypt.hash(new_password, SALT_ROUNDS);
    await userRecord.update({ hashed_password: freshHash });

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (updateError) {
    console.error('[Identity] Credential update failed:', updateError.message);
    return res.status(500).json({
      success: false,
      message: 'Password update could not be completed.',
    });
  }
}

async function fetchMyProfile(req, res) {
  try {
    const userId = req.identity.userId;

    const userRecord = await UserAccount.findByPk(userId, {
      attributes: { exclude: ['hashed_password'] },
    });

    if (!userRecord) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: userRecord,
    });
  } catch (fetchError) {
    console.error('[Identity] Profile fetch failed:', fetchError.message);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve profile.',
    });
  }
}

module.exports = {
  registerNewUser,
  authenticateUser,
  updateCredential,
  fetchMyProfile,
};
