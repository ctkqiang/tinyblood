tb_check_flash_budget:
  xorl %eax, %eax
  cmpq %rsi, %rdi
  seta %al
  retq

tb_check_sram_budget:
  xorl %eax, %eax
  cmpq %rsi, %rdi
  seta %al
  retq

tb_is_high_memory:
  movl $1, %eax
  cmpq %rsi, %rdi
  jae .LBB2_5
  movq %rdx, %rcx
  imulq $100, %rdi, %rax
  movq %rax, %rdx
  orq %rsi, %rdx
  shrq $32, %rdx
  je .LBB2_2
  xorl %edx, %edx
  divq %rsi
  movq %rax, %rdx
  jmp .LBB2_4
.LBB2_2:
  xorl %edx, %edx
  divl %esi
  movl %eax, %edx
.LBB2_4:
  xorl %eax, %eax
  cmpq %rcx, %rdx
  setae %al
.LBB2_5:
  retq

tb_check_pin_overvoltage:
  xorl %eax, %eax
  cmpl %esi, %edi
  seta %al
  retq

tb_memory_delta:
  movq %rdi, %rcx
  subq %rsi, %rcx
  jae .LBB4_1
  subq %rdi, %rsi
  movq %rsi, %rcx
  negq %rcx
  testq %rsi, %rsi
  movabsq $-9223372036854775808, %rax
  cmovnsq %rcx, %rax
  retq
.LBB4_1:
  movabsq $9223372036854775807, %rax
  cmpq %rax, %rcx
  cmovbq %rcx, %rax
  retq

tb_board_flash_limit:
  cmpl $19, %edi
  ja .LBB5_1
  movl %edi, %eax
  movq .Lswitch.table.tb_board_flash_limit(,%rax,8), %rax
  retq
.LBB5_1:
  xorl %eax, %eax
  retq

tb_crc16_ccitt:
  movw $-1, %ax
  testq %rsi, %rsi
  je .LBB6_3
  xorl %ecx, %ecx
.LBB6_2:
  movzbl (%rdi,%rcx), %edx
  shll $8, %edx
  xorl %edx, %eax
  movl %eax, %edx
  addl %eax, %edx
  movl %edx, %r8d
  xorl $4129, %r8d
  testw %ax, %ax
  cmovnsl %edx, %r8d
  movl %r8d, %eax
  addl %r8d, %eax
  movl %eax, %edx
  xorl $4129, %edx
  testw %r8w, %r8w
  cmovnsl %eax, %edx
  movl %edx, %eax
  addl %edx, %eax
  movl %eax, %r8d
  xorl $4129, %r8d
  testw %dx, %dx
  cmovnsl %eax, %r8d
  movl %r8d, %eax
  addl %r8d, %eax
  movl %eax, %edx
  xorl $4129, %edx
  testw %r8w, %r8w
  cmovnsl %eax, %edx
  movl %edx, %eax
  addl %edx, %eax
  movl %eax, %r8d
  xorl $4129, %r8d
  testw %dx, %dx
  cmovnsl %eax, %r8d
  movl %r8d, %eax
  addl %r8d, %eax
  movl %eax, %edx
  xorl $4129, %edx
  testw %r8w, %r8w
  cmovnsl %eax, %edx
  movl %edx, %eax
  addl %edx, %eax
  movl %eax, %r8d
  xorl $4129, %r8d
  testw %dx, %dx
  cmovnsl %eax, %r8d
  movl %r8d, %edx
  addl %r8d, %edx
  movl %edx, %eax
  xorl $4129, %eax
  testw %r8w, %r8w
  cmovnsl %edx, %eax
  incq %rcx
  cmpq %rcx, %rsi
  jne .LBB6_2
.LBB6_3:
  retq
  .section .rodata,"a",@progbits
.Lswitch.table.tb_board_flash_limit:
  .quad 32256
  .quad 253952
  .quad 30720
  .quad 28672
  .quad 524288
  .quad 262144
  .quad 262144
  .quad 4194304
  .quad 4194304
  .quad 8388608
  .quad 4194304
  .quad 4194304
  .quad 2097152
  .quad 2097152
  .quad 65536
  .quad 524288
  .quad 524288
  .quad 1048576
  .quad 8388608
  .quad 8192
  .section ".note.GNU-stack","",@progbits
