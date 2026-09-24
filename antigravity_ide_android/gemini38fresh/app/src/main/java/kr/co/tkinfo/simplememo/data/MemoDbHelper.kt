package kr.co.tkinfo.simplememo.data

import android.content.ContentValues
import android.content.Context
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * 한줄 메모장 SQLite 데이터베이스 헬퍼 클래스
 */
class MemoDbHelper(context: Context) : SQLiteOpenHelper(context, DATABASE_NAME, null, DATABASE_VERSION) {

    companion object {
        private const val DATABASE_NAME = "simplememo.db"
        private const val DATABASE_VERSION = 1

        const val TABLE_MEMO = "memos"
        const val COLUMN_ID = "_id"
        const val COLUMN_CONTENT = "content"
        const val COLUMN_CREATED_AT = "created_at"
        const val COLUMN_UPDATED_AT = "updated_at"

        private const val TABLE_CREATE = """
            CREATE TABLE $TABLE_MEMO (
                $COLUMN_ID INTEGER PRIMARY KEY AUTOINCREMENT,
                $COLUMN_CONTENT TEXT NOT NULL,
                $COLUMN_CREATED_AT TEXT NOT NULL,
                $COLUMN_UPDATED_AT TEXT NOT NULL
            );
        """
    }

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL(TABLE_CREATE)
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        db.execSQL("DROP TABLE IF EXISTS $TABLE_MEMO")
        onCreate(db)
    }

    /**
     * 현재 일시를 "yyyy-MM-dd HH:mm:ss" 포맷으로 반환
     */
    private fun getCurrentDateTime(): String {
        val sdf = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.KOREA)
        return sdf.format(Date())
    }

    /**
     * 새 한줄 메모 등록
     * @param content 메모 내용
     * @return 생성된 메모 ID (실패 시 -1)
     */
    fun insertMemo(content: String): Long {
        val db = writableDatabase
        val now = getCurrentDateTime()
        val values = ContentValues().apply {
            put(COLUMN_CONTENT, content.trim())
            put(COLUMN_CREATED_AT, now)
            put(COLUMN_UPDATED_AT, now)
        }
        return db.insert(TABLE_MEMO, null, values)
    }

    /**
     * 모든 메모 조회 (최신 등록/수정순 정렬)
     * @return 메모 리스트
     */
    fun getAllMemos(): List<Memo> {
        val memoList = mutableListOf<Memo>()
        val db = readableDatabase
        val query = "SELECT * FROM $TABLE_MEMO ORDER BY $COLUMN_ID DESC"
        val cursor: Cursor? = db.rawQuery(query, null)

        cursor?.use {
            val idIndex = it.getColumnIndexOrThrow(COLUMN_ID)
            val contentIndex = it.getColumnIndexOrThrow(COLUMN_CONTENT)
            val createdAtIndex = it.getColumnIndexOrThrow(COLUMN_CREATED_AT)
            val updatedAtIndex = it.getColumnIndexOrThrow(COLUMN_UPDATED_AT)

            while (it.moveToNext()) {
                val memo = Memo(
                    id = it.getLong(idIndex),
                    content = it.getString(contentIndex),
                    createdAt = it.getString(createdAtIndex),
                    updatedAt = it.getString(updatedAtIndex)
                )
                memoList.add(memo)
            }
        }
        return memoList
    }

    /**
     * 특정 ID의 메모 조회
     * @param id 메모 ID
     * @return Memo 객체 (없을 경우 null)
     */
    fun getMemoById(id: Long): Memo? {
        val db = readableDatabase
        val cursor: Cursor? = db.query(
            TABLE_MEMO,
            arrayOf(COLUMN_ID, COLUMN_CONTENT, COLUMN_CREATED_AT, COLUMN_UPDATED_AT),
            "$COLUMN_ID = ?",
            arrayOf(id.toString()),
            null,
            null,
            null
        )

        return cursor?.use {
            if (it.moveToFirst()) {
                val idIndex = it.getColumnIndexOrThrow(COLUMN_ID)
                val contentIndex = it.getColumnIndexOrThrow(COLUMN_CONTENT)
                val createdAtIndex = it.getColumnIndexOrThrow(COLUMN_CREATED_AT)
                val updatedAtIndex = it.getColumnIndexOrThrow(COLUMN_UPDATED_AT)

                Memo(
                    id = it.getLong(idIndex),
                    content = it.getString(contentIndex),
                    createdAt = it.getString(createdAtIndex),
                    updatedAt = it.getString(updatedAtIndex)
                )
            } else {
                null
            }
        }
    }

    /**
     * 메모 내용 수정
     * @param id 수정할 메모 ID
     * @param newContent 새로운 메모 내용
     * @return 업데이트된 행의 수
     */
    fun updateMemo(id: Long, newContent: String): Int {
        val db = writableDatabase
        val now = getCurrentDateTime()
        val values = ContentValues().apply {
            put(COLUMN_CONTENT, newContent.trim())
            put(COLUMN_UPDATED_AT, now)
        }
        return db.update(
            TABLE_MEMO,
            values,
            "$COLUMN_ID = ?",
            arrayOf(id.toString())
        )
    }

    /**
     * 메모 삭제
     * @param id 삭제할 메모 ID
     * @return 삭제된 행의 수
     */
    fun deleteMemo(id: Long): Int {
        val db = writableDatabase
        return db.delete(
            TABLE_MEMO,
            "$COLUMN_ID = ?",
            arrayOf(id.toString())
        )
    }
}
