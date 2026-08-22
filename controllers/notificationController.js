const FcmToken = require('../models/fcmTokenModel');

/**
 * POST /api/notifications/register-token
 * Register or update an FCM token for a user
 * Body: { user_id, token, platform, user_role }
 */
const registerToken = async (req, res) => {
  try {
    const { user_id, token, platform, user_role } = req.body;

    // Validate required fields
    if (!user_id || !token || !platform || !user_role) {
      return res.status(400).json({
        message: 'user_id, token, platform, and user_role are required',
      });
    }

    // Validate platform
    if (!['android', 'ios'].includes(platform)) {
      return res.status(400).json({
        message: 'platform must be "android" or "ios"',
      });
    }

    // Validate user_role
    if (!['Surgeon', 'Healthcare Organizations'].includes(user_role)) {
      return res.status(400).json({
        message: 'user_role must be "Surgeon" or "Healthcare Organizations"',
      });
    }

    // Upsert: if token already exists for this user, update it; otherwise create
    const result = await FcmToken.findOneAndUpdate(
      { user_id, token },
      { user_id, token, platform, user_role },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log(`🔔 FCM token registered for user ${user_id} (${platform})`);

    return res.status(200).json({
      message: 'FCM token registered successfully',
      data: result,
    });
  } catch (error) {
    // Handle duplicate key error gracefully
    if (error.code === 11000) {
      return res.status(200).json({
        message: 'FCM token already registered',
      });
    }
    console.error('🚨 Register token error:', error);
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * DELETE /api/notifications/unregister-token
 * Remove an FCM token (on logout)
 * Body: { user_id, token }
 */
const unregisterToken = async (req, res) => {
  try {
    const { user_id, token } = req.body;

    if (!user_id || !token) {
      return res.status(400).json({
        message: 'user_id and token are required',
      });
    }

    const result = await FcmToken.deleteOne({ user_id, token });

    console.log(`🔕 FCM token unregistered for user ${user_id} (deleted: ${result.deletedCount})`);

    return res.status(200).json({
      message: 'FCM token unregistered successfully',
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error('🚨 Unregister token error:', error);
    return res.status(500).json({
      message: 'Server error',
      error: error.message,
    });
  }
};

module.exports = { registerToken, unregisterToken };
