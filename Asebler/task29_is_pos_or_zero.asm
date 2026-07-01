; Завдання 29: Визначення, чи є задане число додатнім чи нульовим
; Стиль: Студент 4-го курсу

section .data
    number dd -5        ; Задане число
    yes_msg db 'Число є додатнім або нулем', 0xA, 0
    yes_len equ $ - yes_msg
    no_msg db 'Число є від’ємним', 0xA, 0
    no_len equ $ - no_msg

section .text
    global _start

_start:
    mov eax, [number]
    
    cmp eax, 0
    jge is_pos_zero     ; Jump if Greater or Equal (>= 0)

    ; Якщо від'ємне
    mov eax, 4
    mov ebx, 1
    mov ecx, no_msg
    mov edx, no_len
    int 0x80
    jmp exit

is_pos_zero:
    mov eax, 4
    mov ebx, 1
    mov ecx, yes_msg
    mov edx, yes_len
    int 0x80

exit:
    mov eax, 1
    xor ebx, ebx
    int 0x80
