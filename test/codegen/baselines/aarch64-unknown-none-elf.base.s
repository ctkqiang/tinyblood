tb_check_flash_budget:
  cmp x0, x1
  cset w0, hi
  ret

tb_check_sram_budget:
  cmp x0, x1
  cset w0, hi
  ret

tb_is_high_memory:
  cmp x0, x1
  b.hs .LBB2_2
  mov w8, #100
  mul x8, x0, x8
  udiv x8, x8, x1
  cmp x8, x2
  cset w0, hs
  ret
.LBB2_2:
  mov w0, #1
  ret

tb_check_pin_overvoltage:
  cmp w0, w1
  cset w0, hi
  ret

tb_memory_delta:
  subs x8, x0, x1
  b.hs .LBB4_2
  sub x8, x1, x0
  mov x9, #-9223372036854775808
  cmp x8, #0
  csneg x0, x9, x8, lt
  ret
.LBB4_2:
  mov x9, #9223372036854775807
  cmp x8, x9
  csel x0, x8, x9, lo
  ret

tb_board_flash_limit:
  cmp w0, #19
  b.hi .LBB5_2
  adrp x8, .Lswitch.table.tb_board_flash_limit
  add x8, x8, :lo12:.Lswitch.table.tb_board_flash_limit
  ldr x0, [x8, w0, uxtw #3]
  ret
.LBB5_2:
  mov x0, xzr
  ret

tb_crc16_ccitt:
  mov w8, #65535
  cbz x1, .LBB6_3
  mov w9, #4129
.LBB6_2:
  ldrb w10, [x0], #1
  eor w8, w8, w10, lsl #8
  sxth w10, w8
  lsl w8, w8, #1
  eor w11, w8, w9
  cmp w10, #0
  csel w8, w11, w8, lt
  sxth w10, w8
  lsl w8, w8, #1
  eor w11, w8, w9
  cmp w10, #0
  csel w8, w11, w8, lt
  sxth w10, w8
  lsl w8, w8, #1
  eor w11, w8, w9
  cmp w10, #0
  csel w8, w11, w8, lt
  sxth w10, w8
  lsl w8, w8, #1
  eor w11, w8, w9
  cmp w10, #0
  csel w8, w11, w8, lt
  sxth w10, w8
  lsl w8, w8, #1
  eor w11, w8, w9
  cmp w10, #0
  csel w8, w11, w8, lt
  sxth w10, w8
  lsl w8, w8, #1
  eor w11, w8, w9
  cmp w10, #0
  csel w8, w11, w8, lt
  sxth w10, w8
  lsl w8, w8, #1
  eor w11, w8, w9
  cmp w10, #0
  csel w8, w11, w8, lt
  sxth w10, w8
  lsl w8, w8, #1
  eor w11, w8, w9
  cmp w10, #0
  csel w8, w11, w8, lt
  subs x1, x1, #1
  b.ne .LBB6_2
.LBB6_3:
  mov w0, w8
  ret
  .section .rodata,"a",@progbits
.Lswitch.table.tb_board_flash_limit:
  .xword 32256
  .xword 253952
  .xword 30720
  .xword 28672
  .xword 524288
  .xword 262144
  .xword 262144
  .xword 4194304
  .xword 4194304
  .xword 8388608
  .xword 4194304
  .xword 4194304
  .xword 2097152
  .xword 2097152
  .xword 65536
  .xword 524288
  .xword 524288
  .xword 1048576
  .xword 8388608
  .xword 8192
  .section ".note.GNU-stack","",@progbits
