package kr.co.tkinfo.simplememo.ui

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import kr.co.tkinfo.simplememo.R
import kr.co.tkinfo.simplememo.data.MemoDbHelper
import kr.co.tkinfo.simplememo.databinding.ActivityMainBinding

/**
 * 한줄 메모장 메인 액티비티 (목록 및 등록)
 */
class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var dbHelper: MemoDbHelper
    private lateinit var memoAdapter: MemoAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        dbHelper = MemoDbHelper(this)

        initViews()
        setupListeners()
    }

    override fun onResume() {
        super.onResume()
        // 상세 화면에서 수정 또는 삭제 후 복귀 시 목록 갱신
        loadMemos()
    }

    private fun initViews() {
        // RecyclerView 초기화
        memoAdapter = MemoAdapter { memo ->
            // 아이템 클릭 시 상세 화면으로 이동
            val intent = Intent(this, DetailActivity::class.java).apply {
                putExtra(DetailActivity.EXTRA_MEMO_ID, memo.id)
            }
            startActivity(intent)
        }

        binding.rvMemos.apply {
            layoutManager = LinearLayoutManager(this@MainActivity)
            adapter = memoAdapter
        }
    }

    private fun setupListeners() {
        // "등록" 버튼 클릭
        binding.btnAddMemo.setOnClickListener {
            saveMemo()
        }

        // 키보드에서 '완료(Done)'를 눌렀을 때도 바로 등록되도록 처리
        binding.etMemoInput.setOnEditorActionListener { _, actionId, _ ->
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                saveMemo()
                true
            } else {
                false
            }
        }
    }

    /**
     * 한줄 메모 등록 처리
     */
    private fun saveMemo() {
        val content = binding.etMemoInput.text.toString().trim()

        if (content.isEmpty()) {
            Toast.makeText(this, R.string.msg_input_empty, Toast.LENGTH_SHORT).show()
            binding.etMemoInput.requestFocus()
            return
        }

        val insertedId = dbHelper.insertMemo(content)
        if (insertedId != -1L) {
            Toast.makeText(this, R.string.msg_memo_added, Toast.LENGTH_SHORT).show()
            binding.etMemoInput.text?.clear()
            hideKeyboard()
            loadMemos()
            binding.rvMemos.scrollToPosition(0)
        }
    }

    /**
     * SQLite 데이터베이스에서 전체 메모 목록을 불러와 UI에 반영
     */
    private fun loadMemos() {
        val memos = dbHelper.getAllMemos()

        // 메모 개수 갱신
        binding.tvMemoCount.text = getString(R.string.memo_count_format, memos.size)

        if (memos.isEmpty()) {
            binding.rvMemos.visibility = View.GONE
            binding.layoutEmpty.visibility = View.VISIBLE
        } else {
            binding.rvMemos.visibility = View.VISIBLE
            binding.layoutEmpty.visibility = View.GONE
            memoAdapter.submitList(memos)
        }
    }

    /**
     * 소프트 키보드 숨기기
     */
    private fun hideKeyboard() {
        val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as? InputMethodManager
        imm?.hideSoftInputFromWindow(binding.etMemoInput.windowToken, 0)
    }

    override fun onDestroy() {
        dbHelper.close()
        super.onDestroy()
    }
}
