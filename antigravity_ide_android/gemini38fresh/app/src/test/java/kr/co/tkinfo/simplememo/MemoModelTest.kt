package kr.co.tkinfo.simplememo

import kr.co.tkinfo.simplememo.data.Memo
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Test

/**
 * Memo 데이터 모델 단위 테스트
 */
class MemoModelTest {

    @Test
    fun testMemoCreation() {
        val memo = Memo(
            id = 1L,
            content = "테스트 메모 내용입니다.",
            createdAt = "2026-09-24 18:00:00",
            updatedAt = "2026-09-24 18:00:00"
        )

        assertEquals(1L, memo.id)
        assertEquals("테스트 메모 내용입니다.", memo.content)
        assertEquals("2026-09-24 18:00:00", memo.createdAt)
        assertEquals(memo.createdAt, memo.updatedAt)
    }

    @Test
    fun testMemoUpdatedState() {
        val memo = Memo(
            id = 2L,
            content = "수정된 메모 내용입니다.",
            createdAt = "2026-09-24 18:00:00",
            updatedAt = "2026-09-24 18:30:00"
        )

        assertNotEquals(memo.createdAt, memo.updatedAt)
    }
}
