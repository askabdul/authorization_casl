const { Sequelize } = require('sequelize');

async function verifyDatabase() {
  const sequelize = new Sequelize({
    dialect: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'authorization_casl',
    logging: false,
  });

  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    const [results] = await sequelize.query(
      'SELECT id, email, name, role FROM users;',
    );

    if (results.length === 0) {
      console.log(
        '❌ No users found in database. Database needs to be seeded.',
      );
      console.log(
        '\n📝 To fix: Restart the backend server to trigger seeding.',
      );
    } else {
      console.log(`✅ Found ${results.length} users in database:`);
      results.forEach((user) => {
        console.log(`   - ${user.email} (${user.role})`);
      });
    }

    await sequelize.close();
  } catch (error) {
    console.error('❌ Database error:', error.message);
    process.exit(1);
  }
}

verifyDatabase();
