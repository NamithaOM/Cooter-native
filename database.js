import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("items.db");
let dbInitialized = false;

// ---------- INIT DB ----------
export const initDB = () => {
  // db.execSync("DROP TABLE IF EXISTS work;");
  if (dbInitialized) return;
  dbInitialized = true;
  // Items table
  db.execSync(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      stock INTEGER NOT NULL,
      description TEXT
    );
  `);

  // Work table
  db.execSync(`
    CREATE TABLE IF NOT EXISTS work (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerName TEXT NOT NULL,
      workName TEXT,
      address TEXT,
      contact TEXT,
      bookingDate TEXT NOT NULL,
      workDate TEXT NOT NULL,
      workDescription TEXT,
      functionDate TEXT NOT NULL,
      packupDate TEXT NOT NULL,
      totalAmount REAL,
      advAmount REAL
    );
  `);

  // Work items table
  db.execSync(`
    CREATE TABLE IF NOT EXISTS work_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workId INTEGER,
      itemName TEXT NOT NULL,
      qty INTEGER,
      description TEXT,
      FOREIGN KEY (workId) REFERENCES work(id)
    );
  `);

  // Work images table
  db.execSync(`
    CREATE TABLE IF NOT EXISTS work_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workId INTEGER,
      uri TEXT,
      FOREIGN KEY (workId) REFERENCES work(id)
    );
  `);
};

// ---------- ADD WORK WITH ITEMS + IMAGES ----------
export const addWork = (
  customerName,
  workName,
  address,
  contact,
  bookingDate,
  workDate,
  workDescription,
  functionDate,
  packupDate,
  totalAmount,
  advAmount,
  items = [],
  images = []
) => {
  const result = db.runSync(
    `INSERT INTO work 
   (customerName, workName, address, contact, bookingDate, workDate, workDescription, functionDate, packupDate, totalAmount, advAmount) 
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      customerName,
      workName,
      address,
      contact,
      bookingDate,
      workDate,
      workDescription,
      functionDate,
      packupDate,
      totalAmount,
      advAmount,
    ]
  );

  // Use either runtime or TS-safe property
  const workId = result.lastInsertRowid ?? result.lastInsertRowId;

  // Save items
  items.forEach((item) => {
    db.runSync(
      "INSERT INTO work_items (workId, itemName, qty, description) VALUES (?, ?, ?, ?);",
      [workId, item.name, item.qty || 0, item.desc || ""]
    );
  });

  // Save images
  images.forEach((filename) => {
    db.runSync("INSERT INTO work_images (workId, uri) VALUES (?, ?);", [
      workId,
      filename,
    ]);
  });

  return db.getAllSync("SELECT * FROM work;");
};

// ---------- GETTERS ----------
export const getWork = () => {
  return db.getAllSync("SELECT * FROM work;");
};

export const getWorkItems = (workId) => {
  return db.getAllSync("SELECT * FROM work_items WHERE workId = ?;", [workId]);
};

export const getWorkImages = (workId) => {
  return db.getAllSync("SELECT * FROM work_images WHERE workId = ?;", [workId]);
};

// ---------- DELETE ----------
export const deleteWork = (workId) => {
  db.runSync("DELETE FROM work WHERE id = ?;", [workId]);
  db.runSync("DELETE FROM work_items WHERE workId = ?;", [workId]);
  db.runSync("DELETE FROM work_images WHERE workId = ?;", [workId]);
};

// database.js
export const updateWork = (
  workId,
  customerName,
  workName,
  address,
  contact,
  bookingDate,
  workDate,
  workDescription,
  functionDate,
  packupDate,
  totalAmount,
  advAmount,
  items = [],
  images = []
) => {
  // Update main work info
  db.runSync(
    `UPDATE work
     SET customerName=?, workName=?, address=?, contact=?, bookingDate=?, workDate=?, workDescription=?, functionDate=?, packupDate=?, totalAmount=?, advAmount=?
     WHERE id=?;`,
    [
      customerName,
      workName,
      address,
      contact,
      bookingDate,
      workDate,
      workDescription,
      functionDate,
      packupDate,
      totalAmount,
      advAmount,
      workId,
    ]
  );

  // Delete old items and insert new
  db.runSync("DELETE FROM work_items WHERE workId=?;", [workId]);
  items.forEach((item) => {
    db.runSync(
      "INSERT INTO work_items (workId, itemName, qty, description) VALUES (?, ?, ?, ?);",
      [workId, item.itemName, item.qty || 0, item.description || ""]
    );
  });

  // Delete old images and insert new
  db.runSync("DELETE FROM work_images WHERE workId=?;", [workId]);
  images.forEach((img) => {
    db.runSync(
      "INSERT INTO work_images (workId, uri) VALUES (?, ?);",
      [workId, img.uri || img] // handle both uri string or object
    );
  });
};

