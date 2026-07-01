; Завдання 23: Виведення повідомлення про те, чи є задане число додатнім
; Стиль: Студент 4-го курсу

section .data
    number dd 5         ; Задане число
    pos_msg db 'Число є додатнім', 0xA, 0
    pos_len equ $ - pos_msg
    not_pos_msg db 'Число не є додатнім (нуль або від’ємне)', 0xA, 0
    not_pos_len equ $ - not_pos_msg

section .text
    global _start

_start:
    mov eax, [number]
    
    cmp eax, 0
    jg is_positive      ; Jump if Greater (> 0)

    ; Якщо не додатнє
    mov eax, 4
    mov ebx, 1
    mov ecx, not_pos_msg
    mov edx, not_pos_len
    int 0x80
    jmp exit

is_positive:
    mov eax, 4
    mov ebx, 1
    mov ecx, pos_msg
    mov edx, pos_len
    int 0x80

exit:
    mov eax, 1
    xor ebx, ebx
    int 0x80
