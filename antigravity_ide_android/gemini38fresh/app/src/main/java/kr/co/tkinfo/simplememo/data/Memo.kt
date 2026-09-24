package kr.co.tkinfo.simplememo.data

import java.io.Serializable

/**
 * 한줄 메모 데이터 모델
 *
 * @property id 메모 고유 식별자 (PK)
 * @property content 메모 본문 내용
 * @property createdAt 작성 일시 (yyyy-MM-dd HH:mm:ss)
 * @property updatedAt 최종 수정 일시 (yyyy-MM-dd HH:mm:ss)
 */
data class Memo(
    val id: Long = 0L,
    val content: String,
    val createdAt: String,
    val updatedAt: String
) : Serializable
