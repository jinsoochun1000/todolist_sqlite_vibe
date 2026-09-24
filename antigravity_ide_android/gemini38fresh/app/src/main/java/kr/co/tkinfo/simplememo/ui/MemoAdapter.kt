package kr.co.tkinfo.simplememo.ui

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import kr.co.tkinfo.simplememo.data.Memo
import kr.co.tkinfo.simplememo.databinding.ItemMemoBinding

/**
 * 한줄 메모 RecyclerView 어댑터
 */
class MemoAdapter(
    private val onItemClick: (Memo) -> Unit
) : RecyclerView.Adapter<MemoAdapter.MemoViewHolder>() {

    private val memoList = mutableListOf<Memo>()

    fun submitList(newList: List<Memo>) {
        memoList.clear()
        memoList.addAll(newList)
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): MemoViewHolder {
        val binding = ItemMemoBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return MemoViewHolder(binding)
    }

    override fun onBindViewHolder(holder: MemoViewHolder, position: Int) {
        holder.bind(memoList[position])
    }

    override fun getItemCount(): Int = memoList.size

    inner class MemoViewHolder(private val binding: ItemMemoBinding) :
        RecyclerView.ViewHolder(binding.root) {

        fun bind(memo: Memo) {
            binding.tvMemoContent.text = memo.content

            // 작성일시 및 수정일시 표기
            binding.tvMemoDate.text = if (memo.createdAt == memo.updatedAt) {
                "작성: ${memo.createdAt}"
            } else {
                "수정됨: ${memo.updatedAt}"
            }

            binding.cardMemoItem.setOnClickListener {
                onItemClick(memo)
            }
        }
    }
}
