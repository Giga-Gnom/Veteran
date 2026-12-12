import Database from "better-sqlite3";
import { app } from "electron";
import path from 'path';

class DatabaseService {
  constructor() {
    this.db = null;
  }

  async init() {
    if (this.db) return;
  
    if (!app.isReady()) {
      await new Promise(resolve => {
        if (app.isReady()) {
          resolve();
        } else {
          app.once('ready', resolve);
        }
      });
    }
    
    const dbPath = path.join(app.getPath('userData'), 'kiosk.db');
    this.db = new Database(dbPath);
    this.db.pragma('foreign_keys = ON');
    this.createTables();
  }

  createTables() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS standart_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_name TEXT NOT NULL,
        upload_date DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS newspapers_years(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        year INTEGER UNIQUE NOT NULL,
        title TEXT NOT NULL
      )
    `);
    
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS newspapers_quarters(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quarter INTEGER CHECK (quarter >= 1 AND quarter <= 4),
        year_id INTEGER,
        title TEXT,
        UNIQUE (year_id, quarter),
        FOREIGN KEY (year_id) REFERENCES newspapers_years(id) ON DELETE CASCADE
      )
    `);
    
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS newspapers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quarter_id INTEGER,
        title TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_name TEXT NOT NULL,
        issue_date TEXT,
        issue_number TEXT,
        upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (quarter_id) REFERENCES newspapers_quarters(id) ON DELETE SET NULL
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS awards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_name TEXT NOT NULL,
        description TEXT,
        upload_date DATETIME DEFAULT CURRENT_TIME,
        image_path TEXT
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS gallery_folders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL
      )
    `);
    
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS gallery_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        image_path TEXT NOT NULL,
        image_name TEXT NOT NULL,
        folder_id INTEGER,
        FOREIGN KEY (folder_id) REFERENCES gallery_folders(id) ON DELETE CASCADE
      )
    `);
    
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS slider_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        image_path TEXT NOT NULL,
        image_name TEXT NOT NULL
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS regions(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        region_name TEXT NOT NULL,
        document_name TEXT NOT NULL,
        document_path TEXT NOT NULL,
        logo_path TEXT NOT NULL,
        upload_date DATETIME DEFAULT CURRENT_TIME
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS statistic_charts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        chart_name TEXT NOT NULL,
        sort_order INTEGER DEFAULT 0,
        chart_type TEXT DEFAULT 'bar',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS chart_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        chart_id INTEGER NOT NULL,
        category_name TEXT NOT NULL,
        sort_order INTEGER DEFAULT 0,
        FOREIGN KEY (chart_id) REFERENCES statistic_charts(id) ON DELETE CASCADE
      )
    `);
    
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS chart_datasets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        chart_id INTEGER NOT NULL,
        dataset_label TEXT NOT NULL,
        dataset_color TEXT NOT NULL,
        border_color TEXT NOT NULL,
        sort_order INTEGER DEFAULT 0,
        FOREIGN KEY (chart_id) REFERENCES statistic_charts(id) ON DELETE CASCADE
      )
    `);
    
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS chart_data_points (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dataset_id INTEGER NOT NULL,
        category_id INTEGER NOT NULL,
        data_value DECIMAL(10, 2) NOT NULL,
        FOREIGN KEY (dataset_id) REFERENCES chart_datasets(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES chart_categories(id) ON DELETE CASCADE
      )
    `);

    this.db.exec(`          
      CREATE TABLE IF NOT EXISTS area_organizations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        head_text TEXT NOT NULL,
        is_head boolean NOT NULL DEFAULT FALSE,
        director TEXT,
        phone TEXT,
        address TEXT NOT NULL,
        district_name TEXT,
        area_num INTEGER
      )
    `);

    // ========== Методический отдел ==========

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS methodical_sections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        sort_order INTEGER DEFAULT 0
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS methodical_document_types (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        sort_order INTEGER DEFAULT 0
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS methodical_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section_id INTEGER NOT NULL,
        doc_type_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        file_path TEXT,
        file_name TEXT,
        external_url TEXT,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (section_id) REFERENCES methodical_sections(id) ON DELETE CASCADE,
        FOREIGN KEY (doc_type_id) REFERENCES methodical_document_types(id) ON DELETE RESTRICT
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS methodical_partners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        external_url TEXT,          -- <-- НОВОЕ ПОЛЕ (необязательное)
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (section_id) REFERENCES methodical_sections(id) ON DELETE CASCADE
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS methodical_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        file_path TEXT,
        file_name TEXT,
        external_url TEXT,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (section_id) REFERENCES methodical_sections(id) ON DELETE CASCADE
      )
    `);

    // this.db.exec(`
    //   CREATE TABLE IF NOT EXISTS methodical_lectures (
    //     id INTEGER PRIMARY KEY AUTOINCREMENT,
    //     title TEXT NOT NULL,
    //     file_path TEXT,
    //     file_name TEXT,
    //     external_url TEXT,
    //     sort_order INTEGER DEFAULT 0,
    //     created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    //   )
    // `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS methodical_work_plans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        plan_type TEXT DEFAULT 'table', -- 'table' (таблица) или 'file' (файл)
        columns TEXT NOT NULL DEFAULT '[]',
        file_path TEXT,                 -- Путь к файлу, если это файл
        file_name TEXT,                 -- Имя файла
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS methodical_work_plan_rows (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plan_id INTEGER NOT NULL,
        data TEXT NOT NULL DEFAULT '{}',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (plan_id) REFERENCES methodical_work_plans(id) ON DELETE CASCADE
      )
    `);

        // Таблица для групп результатов
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS methodical_result_groups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (section_id) REFERENCES methodical_sections(id) ON DELETE CASCADE
      )
    `);

    // Безопасная миграция: добавляем group_id, если её ещё нет
    try {
      const tableInfo = this.db.prepare("PRAGMA table_info(methodical_results)").all();
      if (!tableInfo.some(col => col.name === 'group_id')) {
        this.db.exec(`ALTER TABLE methodical_results ADD COLUMN group_id INTEGER REFERENCES methodical_result_groups(id) ON DELETE SET NULL`);
        console.log('✅ Добавлена колонка group_id в methodical_results');
      }
    } catch (e) {
      console.error('Ошибка миграции group_id:', e);
    }

    this.db.exec(`CREATE INDEX IF NOT EXISTS idx_mp_docs_section ON methodical_documents(section_id)`);
    this.db.exec(`CREATE INDEX IF NOT EXISTS idx_mp_partners_section ON methodical_partners(section_id)`);
    this.db.exec(`CREATE INDEX IF NOT EXISTS idx_mp_results_section ON methodical_results(section_id)`);
    this.db.exec(`CREATE INDEX IF NOT EXISTS idx_mp_rows_plan ON methodical_work_plan_rows(plan_id)`);

    // Сиды справочников (идемпотентно)
    this.db.exec(`
      INSERT OR IGNORE INTO methodical_sections (code, title, sort_order) VALUES
        ('social_protection',   'Социальная защита ветеранов и пенсионеров', 1),
        ('patriotic_education', 'Патриотическое воспитание молодежи',        2),
        ('org_planning',        'Организационно-плановая работа',            3),
        ('cultural_planning',   'Культурно-массовая работа',                 4),
        ('info_analytical',     'Информационно-аналитическая работа',        5),
        ('lectures',            'Взаимодействие с лекторской группой',       6)
    `);

    this.db.exec(`
      INSERT OR IGNORE INTO methodical_document_types (code, title, sort_order) VALUES
        ('normative',       'Нормативно-правовые документы', 1),
        ('recommendations', 'Методические рекомендации',     2),
        ('manuals',         'Пособия, памятки',              3)
    `);

    this.db.exec(`
        UPDATE methodical_document_types
        SET title = 'Пособия, памятки и другие материалы'
        WHERE id=3;
      `);

    this.db.exec(`
      UPDATE methodical_sections
      SET title = 'Информационная работа'
      WHERE id=5;
      `)

    console.log('✅ Таблицы созданы успешно');
  }

  async getAll(table) {
    await this.init();
    console.log(`📋 Getting all from ${table}`);
    const stmt = this.db.prepare(`SELECT * FROM ${table}`);
    const result = stmt.all();
    console.log(`✅ Found ${result.length} records`);
    return result;
  }

  async insert(table, data) {
    await this.init();
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => '?').join(', ');
    const query = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
    const stmt = this.db.prepare(query);
    const result = stmt.run(...values);
    return result.lastInsertRowid;
  }

  async delete(table, id) {
    await this.init();
    const stmt = this.db.prepare(`DELETE FROM ${table} WHERE id = ?`);
    return stmt.run(id);
  }
}

export default new DatabaseService();