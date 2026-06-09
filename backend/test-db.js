const mysql = require('mysql2/promise');

async function test(password) {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'root',
      password: password,
      port: 3306,
    });
    console.log(`Success with password: "${password}"`);
    await connection.end();
  } catch (err) {
    console.error(`Failed with password: "${password}" - ${err.message}`);
  }
}

async function main() {
  await test('');
  await test('root');
}

main();
