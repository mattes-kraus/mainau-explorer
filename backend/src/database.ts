import { Sequelize } from 'sequelize';

export const sequelize = new Sequelize('postgres://admin:Gruppe-08@localhost:5432/postgres', {timezone: 'Europe/Berlin'});


// test the database connection
sequelize
  .authenticate()
  .then(() => {
    console.log('Connection has been established successfully.');
  })
  .catch((error) => {
    console.error('Unable to connect to the database:', error);
  });