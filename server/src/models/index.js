const UserAccount = require('./UserAccount');
const StoreEntity = require('./StoreEntity');
const RatingRecord = require('./RatingRecord');

// Define database associations between models
function wireAssociations() {
  // A user can own one store
  UserAccount.hasOne(StoreEntity, {
    foreignKey: 'owner_id',
    as: 'ownedStore',
  });
  StoreEntity.belongsTo(UserAccount, {
    foreignKey: 'owner_id',
    as: 'storeOwner',
  });

  // A user can submit many ratings
  UserAccount.hasMany(RatingRecord, {
    foreignKey: 'user_id',
    as: 'submittedRatings',
  });
  RatingRecord.belongsTo(UserAccount, {
    foreignKey: 'user_id',
    as: 'ratingAuthor',
  });

  // A store can receive many ratings
  StoreEntity.hasMany(RatingRecord, {
    foreignKey: 'store_id',
    as: 'receivedRatings',
  });
  RatingRecord.belongsTo(StoreEntity, {
    foreignKey: 'store_id',
    as: 'ratedStore',
  });
}

module.exports = {
  UserAccount,
  StoreEntity,
  RatingRecord,
  wireAssociations,
};
