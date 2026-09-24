import express from 'express';
import cors from 'cors';
import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const dbPath = path.join(__dirname, 'simplememo.db');
const db = new DatabaseSync(dbPath);

// Create table if not exists
db.exec(`
  CREATE TABLE IF NOT EXISTS memos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT (datetime('now', 'localtime')),
    updated_at DATETIME DEFAULT (datetime('now', 'localtime'))
  );
`);

// Seed default memos if table is empty
const countQuery = db.prepare('SELECT count(*) as count FROM memos');
if (countQuery.get().count === 0) {
  const insert = db.prepare('INSERT INTO memos (content) VALUES (?)');
  insert.run('심플메모에 오신 것을 환영합니다! 🎉');
  insert.run('목록에서 메모를 선택하면 상세페이지로 이동합니다 🔍');
  insert.run('상세페이지 하단의 목록, 수정, 삭제 기능을 확인해보세요 ✍️');
}

// API Routes
// 1. Get all memos
app.get('/api/memos', (req, res) => {
  try {
    const query = db.prepare('SELECT * FROM memos ORDER BY id DESC');
    const memos = query.all();
    res.json({ success: true, data: memos });
  } catch (error) {
    console.error('Error fetching memos:', error);
    res.status(500).json({ success: false, error: '메모 목록을 가져오는 중 오류가 발생했습니다.' });
  }
});

// 2. Get single memo by id
app.get('/api/memos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const query = db.prepare('SELECT * FROM memos WHERE id = ?');
    const memo = query.get(Number(id));
    if (!memo) {
      return res.status(404).json({ success: false, error: '해당 메모를 찾을 수 없습니다.' });
    }
    res.json({ success: true, data: memo });
  } catch (error) {
    console.error('Error fetching memo:', error);
    res.status(500).json({ success: false, error: '메모를 조회하는 중 오류가 발생했습니다.' });
  }
});

// 3. Create memo
app.post('/api/memos', (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: '메모 내용을 입력해주세요.' });
    }

    const insert = db.prepare(`
      INSERT INTO memos (content, created_at, updated_at) 
      VALUES (?, datetime('now', 'localtime'), datetime('now', 'localtime'))
    `);
    const result = insert.run(content.trim());

    const select = db.prepare('SELECT * FROM memos WHERE id = ?');
    const createdMemo = select.get(result.lastInsertRowid);

    res.status(201).json({ success: true, data: createdMemo });
  } catch (error) {
    console.error('Error creating memo:', error);
    res.status(500).json({ success: false, error: '메모를 등록하는 중 오류가 발생했습니다.' });
  }
});

// 4. Update memo
app.put('/api/memos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: '수정할 메모 내용을 입력해주세요.' });
    }

    const update = db.prepare(`
      UPDATE memos 
      SET content = ?, updated_at = datetime('now', 'localtime') 
      WHERE id = ?
    `);
    const result = update.run(content.trim(), Number(id));

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: '수정할 메모를 찾을 수 없습니다.' });
    }

    const select = db.prepare('SELECT * FROM memos WHERE id = ?');
    const updatedMemo = select.get(Number(id));

    res.json({ success: true, data: updatedMemo });
  } catch (error) {
    console.error('Error updating memo:', error);
    res.status(500).json({ success: false, error: '메모를 수정하는 중 오류가 발생했습니다.' });
  }
});

// 5. Delete memo
app.delete('/api/memos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const deleteStmt = db.prepare('DELETE FROM memos WHERE id = ?');
    const result = deleteStmt.run(Number(id));

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: '삭제할 메모를 찾을 수 없습니다.' });
    }

    res.json({ success: true, message: '메모가 성공적으로 삭제되었습니다.' });
  } catch (error) {
    console.error('Error deleting memo:', error);
    res.status(500).json({ success: false, error: '메모를 삭제하는 중 오류가 발생했습니다.' });
  }
});

// Serve static frontend in production
app.use(express.static(path.join(__dirname, 'dist')));
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    const indexPath = path.join(__dirname, 'dist', 'index.html');
    return res.sendFile(indexPath, (err) => {
      if (err) {
        res.status(404).send('Not Found');
      }
    });
  }
  next();
});

app.listen(PORT, () => {
  console.log(`[SQLite Server] 심플메모 API 서버 실행 중: http://localhost:${PORT}`);
});
