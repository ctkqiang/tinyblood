vim.filetype.add({
  extension = { blood = "blood" },
})

local group = vim.api.nvim_create_augroup("tinyblood_project", { clear = true })

vim.api.nvim_create_autocmd("FileType", {
  group = group,
  pattern = "blood",
  callback = function(args)
    local buf = args.buf
    vim.bo[buf].expandtab = true
    vim.bo[buf].shiftwidth = 4
    vim.bo[buf].tabstop = 4
    vim.bo[buf].softtabstop = 4
    vim.bo[buf].commentstring = "// %s"
    vim.api.nvim_buf_call(buf, function()
      vim.cmd([[
        syntax clear
        syntax keyword bloodKeyword namespace pub fn priv struct enum service layer provide needs fails match let mut move for in if else while return try true false
        syntax keyword bloodType str bool u8 u16 u32 u64 i8 i16 i32 i64 f32 f64 Option Vec
        syntax match bloodComment "//.*$"
        syntax region bloodString start=+"+ skip=+\.+ end=+"+
        highlight default link bloodKeyword Keyword
        highlight default link bloodType Type
        highlight default link bloodComment Comment
        highlight default link bloodString String
      ]])
    end)
  end,
})

vim.api.nvim_create_autocmd("FileType", {
  group = group,
  pattern = "makefile",
  callback = function(args)
    vim.bo[args.buf].expandtab = false
  end,
})
