tb_check_flash_budget:
  subs r0, r2, r0
  sbcs.w r0, r3, r1
  mov.w r0, #0
  it lo
  movlo r0, #1
  bx lr

tb_check_sram_budget:
  subs r0, r2, r0
  sbcs.w r0, r3, r1
  mov.w r0, #0
  it lo
  movlo r0, #1
  bx lr

tb_is_high_memory:
  subs.w r12, r0, r2
  sbcs.w r12, r1, r3
  itt hs
  movhs r0, #1
  bxhs lr
.LBB2_1:
  push {r4, r5, r7, lr}
  mov.w r12, #100
  umull r0, lr, r0, r12
  mla r1, r1, r12, lr
  ldrd r5, r4, [sp, #16]
  bl __aeabi_uldivmod
  subs r0, r0, r5
  sbcs.w r0, r1, r4
  mov.w r0, #0
  it hs
  movhs r0, #1
  pop {r4, r5, r7, pc}

tb_check_pin_overvoltage:
  movs r2, #0
  cmp r0, r1
  it hi
  movhi r2, #1
  mov r0, r2
  bx lr

tb_memory_delta:
  subs.w r12, r0, r2
  sbcs.w r12, r1, r3
  bhs .LBB4_2
  subs r0, r2, r0
  sbc.w r2, r3, r1
  rsbs r0, r0, #0
  mov.w r1, #0
  sbcs r1, r2
  cmp r2, #0
  itt mi
  movmi r0, #0
  movmi.w r1, #-2147483648
  bx lr
.LBB4_2:
  subs r0, r0, r2
  sbcs r1, r3
  cmp.w r1, #-1
  itt le
  movle.w r0, #-1
  mvnle r1, #-2147483648
  bx lr

tb_board_flash_limit:
  cmp r0, #19
  bhi .LBB5_13
  mov r2, r0
  movs r1, #0
  mov.w r0, #32256
.LCPI5_0:
  tbb [pc, r2]
.LJTI5_0:
  .byte (.LBB5_14-(.LCPI5_0+4))/2
  .byte (.LBB5_11-(.LCPI5_0+4))/2
  .byte (.LBB5_9-(.LCPI5_0+4))/2
  .byte (.LBB5_10-(.LCPI5_0+4))/2
  .byte (.LBB5_4-(.LCPI5_0+4))/2
  .byte (.LBB5_5-(.LCPI5_0+4))/2
  .byte (.LBB5_5-(.LCPI5_0+4))/2
  .byte (.LBB5_3-(.LCPI5_0+4))/2
  .byte (.LBB5_3-(.LCPI5_0+4))/2
  .byte (.LBB5_6-(.LCPI5_0+4))/2
  .byte (.LBB5_3-(.LCPI5_0+4))/2
  .byte (.LBB5_3-(.LCPI5_0+4))/2
  .byte (.LBB5_7-(.LCPI5_0+4))/2
  .byte (.LBB5_7-(.LCPI5_0+4))/2
  .byte (.LBB5_8-(.LCPI5_0+4))/2
  .byte (.LBB5_4-(.LCPI5_0+4))/2
  .byte (.LBB5_4-(.LCPI5_0+4))/2
  .byte (.LBB5_12-(.LCPI5_0+4))/2
  .byte (.LBB5_6-(.LCPI5_0+4))/2
  .byte (.LBB5_15-(.LCPI5_0+4))/2
.LBB5_3:
  mov.w r0, #4194304
  bx lr
.LBB5_4:
  mov.w r0, #524288
  bx lr
.LBB5_5:
  mov.w r0, #262144
  bx lr
.LBB5_6:
  mov.w r0, #8388608
  bx lr
.LBB5_7:
  mov.w r0, #2097152
  bx lr
.LBB5_8:
  mov.w r0, #65536
  bx lr
.LBB5_9:
  mov.w r0, #30720
  bx lr
.LBB5_10:
  mov.w r0, #28672
  bx lr
.LBB5_11:
  mov.w r0, #253952
  bx lr
.LBB5_12:
  mov.w r0, #1048576
  bx lr
.LBB5_13:
  movs r0, #0
  movs r1, #0
.LBB5_14:
  bx lr
.LBB5_15:
  mov.w r0, #8192
  bx lr

tb_crc16_ccitt:
  cmp r1, #0
  movw r2, #65535
  beq.w .LBB6_7
  cmp r1, #1
  bne .LBB6_3
  movs r3, #0
  lsls r1, r1, #31
  bne .LBB6_6
  b .LBB6_7
.LBB6_3:
  push {r4, r5, r6, lr}
  bic r3, r1, #1
  rsb.w r12, r3, #0
  mvn lr, #1
  movw r3, #4129
.LBB6_4:
  add.w r4, r0, lr
  ldrb r5, [r4, #2]
  ldrb r4, [r4, #3]
  eor.w r2, r2, r5, lsl #8
  sxth r5, r2
  lsls r6, r2, #1
  cmp r5, #0
  it mi
  eormi.w r6, r3, r2, lsl #1
  sxth r2, r6
  lsls r5, r6, #1
  cmp r2, #0
  it mi
  eormi.w r5, r3, r6, lsl #1
  sxth r2, r5
  lsls r6, r5, #1
  cmp r2, #0
  it mi
  eormi.w r6, r3, r5, lsl #1
  sxth r2, r6
  lsls r5, r6, #1
  cmp r2, #0
  it mi
  eormi.w r5, r3, r6, lsl #1
  sxth r2, r5
  lsls r6, r5, #1
  cmp r2, #0
  it mi
  eormi.w r6, r3, r5, lsl #1
  sxth r2, r6
  lsls r5, r6, #1
  cmp r2, #0
  it mi
  eormi.w r5, r3, r6, lsl #1
  sxth r2, r5
  lsls r6, r5, #1
  cmp r2, #0
  it mi
  eormi.w r6, r3, r5, lsl #1
  sxth r2, r6
  lsls r5, r6, #1
  cmp r2, #0
  it mi
  eormi.w r5, r3, r6, lsl #1
  eor.w r2, r5, r4, lsl #8
  sxth r4, r2
  lsls r5, r2, #1
  cmp r4, #0
  it mi
  eormi.w r5, r3, r2, lsl #1
  sxth r2, r5
  lsls r4, r5, #1
  cmp r2, #0
  it mi
  eormi.w r4, r3, r5, lsl #1
  sxth r2, r4
  lsls r5, r4, #1
  cmp r2, #0
  it mi
  eormi.w r5, r3, r4, lsl #1
  sxth r2, r5
  lsls r4, r5, #1
  cmp r2, #0
  it mi
  eormi.w r4, r3, r5, lsl #1
  sxth r2, r4
  lsls r5, r4, #1
  cmp r2, #0
  it mi
  eormi.w r5, r3, r4, lsl #1
  sxth r2, r5
  lsls r4, r5, #1
  cmp r2, #0
  it mi
  eormi.w r4, r3, r5, lsl #1
  sxth r2, r4
  lsls r5, r4, #1
  cmp r2, #0
  it mi
  eormi.w r5, r3, r4, lsl #1
  sxth r4, r5
  add.w lr, lr, #2
  lsls r2, r5, #1
  cmp r4, #0
  add.w r4, r12, lr
  it mi
  eormi.w r2, r3, r5, lsl #1
  adds r4, #2
  bne .LBB6_4
  add.w r3, lr, #2
  pop.w {r4, r5, r6, lr}
  lsls r1, r1, #31
  beq .LBB6_7
.LBB6_6:
  ldrb r0, [r0, r3]
  eor.w r1, r2, r0, lsl #8
  sxth r2, r1
  lsls r3, r1, #1
  movw r0, #4129
  cmp r2, #0
  it mi
  eormi.w r3, r0, r1, lsl #1
  sxth r1, r3
  lsls r2, r3, #1
  cmp r1, #0
  it mi
  eormi.w r2, r0, r3, lsl #1
  sxth r1, r2
  lsls r3, r2, #1
  cmp r1, #0
  it mi
  eormi.w r3, r0, r2, lsl #1
  sxth r1, r3
  lsls r2, r3, #1
  cmp r1, #0
  it mi
  eormi.w r2, r0, r3, lsl #1
  sxth r1, r2
  lsls r3, r2, #1
  cmp r1, #0
  it mi
  eormi.w r3, r0, r2, lsl #1
  sxth r1, r3
  lsls r2, r3, #1
  cmp r1, #0
  it mi
  eormi.w r2, r0, r3, lsl #1
  sxth r1, r2
  lsls r3, r2, #1
  cmp r1, #0
  it mi
  eormi.w r3, r0, r2, lsl #1
  sxth r1, r3
  lsls r2, r3, #1
  cmp r1, #0
  it mi
  eormi.w r2, r0, r3, lsl #1
.LBB6_7:
  uxth r0, r2
  bx lr
  .section ".note.GNU-stack","",%progbits
