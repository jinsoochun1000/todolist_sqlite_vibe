package kr.co.tkinfo.simplememo.ui

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import kr.co.tkinfo.simplememo.R
import kr.co.tkinfo.simplememo.data.Memo
import kr.co.tkinfo.simplememo.data.MemoDbHelper
import kr.co.tkinfo.simplememo.databinding.ActivityDetailBinding

/**
 * 한줄 메모 상세 및 수정/삭제 액티비티
 */
class DetailActivity : AppCompatActivity() {

    companion object {
        const val EXTRA_MEMO_ID = "extra_memo_id"
    }

    private lateinit var binding: ActivityDetailBinding
    private lateinit var dbHelper: MemoDbHelper
    private var memoId: Long = -1L
    private var currentMemo: Memo? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityDetailBinding.inflate(layoutInflater)
        setContentView(binding.root)

        dbHelper = MemoDbHelper(this)
        memoId = intent.getLongExtra(EXTRA_MEMO_ID, -1L)

        if (memoId == -1L) {
            Toast.makeText(this, R.string.msg_memo_not_found, Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        setupToolbar()
        loadMemoDetail()
        setupActionButtons()
    }

    private fun setupToolbar() {
        binding.toolbarDetail.setNavigationOnClickListener {
            // 상단 뒤로가기 클릭 시 목록 화면으로 복귀
            finish()
        }
    }

    /**
     * SQLite에서 메모 상세 정보를 불러와 화면에 설정
     */
    private fun loadMemoDetail() {
        val memo = dbHelper.getMemoById(memoId)
        if (memo == null) {
            Toast.makeText(this, R.string.msg_memo_not_found, Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        currentMemo = memo

        // 메모 내용 세팅 및 커서를 끝으로 이동
        binding.etDetailContent.setText(memo.content)
        binding.etDetailContent.setSelection(memo.content.length)

        // 작성일시 표시
        binding.tvDetailCreatedAt.text = getString(R.string.created_at_label, memo.createdAt)

        // 수정일시 표시 (작성일과 다른 경우에 표시)
        if (memo.createdAt != memo.updatedAt) {
            binding.tvDetailUpdatedAt.visibility = View.VISIBLE
            binding.tvDetailUpdatedAt.text = getString(R.string.updated_at_label, memo.updatedAt)
        } else {
            binding.tvDetailUpdatedAt.visibility = View.GONE
        }
    }

    /**
     * 하단 액션 버튼 이벤트 설정 (수정, 삭제, 목록)
     */
    private fun setupActionButtons() {
        // 1. "수정" 버튼 클릭
        binding.btnUpdate.setOnClickListener {
            updateMemo()
        }

        // 2. "삭제" 버튼 클릭
        binding.btnDelete.setOnClickListener {
            showDeleteConfirmDialog()
        }

        // 3. "목록" 버튼 클릭
        binding.btnList.setOnClickListener {
            // 목록 화면으로 바로 복귀
            finish()
        }
    }

    /**
     * 메모 수정 처리
     */
    private fun updateMemo() {
        val newContent = binding.etDetailContent.text.toString().trim()

        if (newContent.isEmpty()) {
            Toast.makeText(this, R.string.msg_input_empty, Toast.LENGTH_SHORT).show()
            binding.etDetailContent.requestFocus()
            return
        }

        val rowsAffected = dbHelper.updateMemo(memoId, newContent)
        if (rowsAffected > 0) {
            Toast.makeText(this, R.string.msg_memo_updated, Toast.LENGTH_SHORT).show()
            // 수정 완료 후 목록으로 복귀
            finish()
        } else {
            Toast.makeText(this, R.string.msg_memo_not_found, Toast.LENGTH_SHORT).show()
        }
    }

    /**
     * 메모 삭제 확인 팝업 다이얼로그 표시
     */
    private fun showDeleteConfirmDialog() {
        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.dialog_delete_title)
            .setMessage(R.string.dialog_delete_message)
            .setPositiveButton(R.string.dialog_delete_confirm) { _, _ ->
                deleteMemo()
            }
            .setNegativeButton(R.string.dialog_cancel, null)
            .show()
    }

    /**
     * 메모 삭제 처리
     */
    private fun deleteMemo() {
        val rowsAffected = dbHelper.deleteMemo(memoId)
        if (rowsAffected > 0) {
            Toast.makeText(this, R.string.msg_memo_deleted, Toast.LENGTH_SHORT).show()
            // 삭제 완료 후 목록으로 복귀
            finish()
        } else {
            Toast.makeText(this, R.string.msg_memo_not_found, Toast.LENGTH_SHORT).show()
        }
    }

    override fun onDestroy() {
        dbHelper.close()
        super.onDestroy()
    }
}
