const { getMessaging } = require('../config/firebase');
const FcmToken = require('../models/fcmTokenModel');

/**
 * Send push notification to a specific user by their user_id
 * @param {String} userId - The user's _id from sign_up collection
 * @param {String} title - Notification title
 * @param {String} body - Notification body text
 * @param {Object} data - Optional extra data payload
 */
const sendToUser = async (userId, title, body, data = {}) => {
  try {
    const messaging = getMessaging();
    if (!messaging) {
      console.warn('⚠️ Cannot send push notification: Firebase Messaging not initialized');
      return { success: false, reason: 'firebase_not_initialized' };
    }

    const tokenDocs = await FcmToken.find({ user_id: userId }).lean();

    if (!tokenDocs.length) {
      return { success: false, reason: 'no_tokens' };
    }

    const tokens = tokenDocs.map((doc) => doc.token);

    // Prepare message payload
    const multicastMessage = {
      tokens,
      notification: { title, body },
      data: {
        ...Object.fromEntries(
          Object.entries(data).map(([k, v]) => [k, String(v)])
        ),
        type: String(data.type || 'general'),
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'surgeon_search_channel',
          sound: 'default',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    // ✅ High-efficiency single batch request
    const response = await messaging.sendEachForMulticast(multicastMessage);

    // Clean up invalid/expired tokens in one pass
    const tokensToRemove = [];
    response.responses.forEach((resp, idx) => {
      if (!resp.success) {
        const errCode = resp.error?.code;
        if (
          errCode === 'messaging/registration-token-not-registered' ||
          errCode === 'messaging/invalid-registration-token' ||
          errCode === 'messaging/invalid-argument'
        ) {
          tokensToRemove.push(tokens[idx]);
        }
      }
    });

    if (tokensToRemove.length > 0) {
      await FcmToken.deleteMany({ token: { $in: tokensToRemove } });
      console.log(`🗑️ Removed ${tokensToRemove.length} stale FCM token(s) for user ${userId}`);
    }

    return {
      success: true,
      sent: response.successCount,
      failed: response.failureCount,
    };
  } catch (error) {
    console.error('🚨 sendToUser error:', error.message);
    return { success: false, reason: error.message };
  }
};

/**
 * Send push notification to all users of a specific role in optimized batches of 500
 * @param {String} role - 'Surgeon' or 'Healthcare Organizations'
 * @param {String} title - Notification title
 * @param {String} body - Notification body text
 * @param {Object} data - Optional extra data payload
 */
const sendToRole = async (role, title, body, data = {}) => {
  try {
    const messaging = getMessaging();
    if (!messaging) {
      console.warn('⚠️ Cannot send push notification: Firebase Messaging not initialized');
      return { success: false, reason: 'firebase_not_initialized' };
    }

    const tokenDocs = await FcmToken.find({ user_role: role }).select('token').lean();

    if (!tokenDocs.length) {
      return { success: false, reason: 'no_tokens' };
    }

    const allTokens = tokenDocs.map((doc) => doc.token);
    const batchSize = 500; // FCM multicast maximum limit
    let totalSuccess = 0;
    let totalFailed = 0;
    const tokensToRemove = [];

    // Process in parallel batches of 500
    for (let i = 0; i < allTokens.length; i += batchSize) {
      const batchTokens = allTokens.slice(i, i + batchSize);

      const multicastMessage = {
        tokens: batchTokens,
        notification: { title, body },
        data: {
          ...Object.fromEntries(
            Object.entries(data).map(([k, v]) => [k, String(v)])
          ),
          type: String(data.type || 'general'),
        },
        android: {
          priority: 'high',
          notification: {
            channelId: 'surgeon_search_channel',
            sound: 'default',
          },
        },
        apns: {
          payload: { aps: { sound: 'default', badge: 1 } },
        },
      };

      const response = await messaging.sendEachForMulticast(multicastMessage);
      totalSuccess += response.successCount;
      totalFailed += response.failureCount;

      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          const errCode = resp.error?.code;
          if (
            errCode === 'messaging/registration-token-not-registered' ||
            errCode === 'messaging/invalid-registration-token' ||
            errCode === 'messaging/invalid-argument'
          ) {
            tokensToRemove.push(batchTokens[idx]);
          }
        }
      });
    }

    if (tokensToRemove.length > 0) {
      await FcmToken.deleteMany({ token: { $in: tokensToRemove } });
      console.log(`🗑️ Removed ${tokensToRemove.length} stale FCM token(s) across role ${role}`);
    }

    console.log(`📊 Role broadcast to ${role}: ${totalSuccess} sent, ${totalFailed} failed`);
    return { success: true, sent: totalSuccess, failed: totalFailed };
  } catch (error) {
    console.error('🚨 sendToRole error:', error.message);
    return { success: false, reason: error.message };
  }
};

module.exports = { sendToUser, sendToRole };
