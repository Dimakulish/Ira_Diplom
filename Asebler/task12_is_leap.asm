; Завдання 12: Визначення, чи є рік високосним
; Стиль: Студент 4-го курсу

section .data
    year dd 2024        ; Заданий рік
    leap_msg db 'Рік є високосним', 0xA, 0
    leap_len equ $ - leap_msg
    not_leap_msg db 'Рік не є високосним', 0xA, 0
    not_leap_len equ $ - not_leap_msg

section .text
    global _start

_start:
    mov eax, [year]
    
    ; Рік високосний, якщо ділиться на 400 АБО (ділиться на 4 І НЕ ділиться на 100)
    
    ; Перевірка на 400
    xor edx, edx
    mov ecx, 400
    div ecx
    test edx, edx
    jz is_leap          ; Ділиться на 400 -> високосний

    ; Перевірка на 100
    mov eax, [year]
    xor edx, edx
    mov ecx, 100
    div ecx
    test edx, edx
    jz not_leap         ; Ділиться на 100 (але не на 400) -> не високосний

    ; Перевірка на 4
    mov eax, [year]
    xor edx, edx
    mov ecx, 4
    div ecx
    test edx, edx
    jz is_leap          ; Ділиться на 4 (і не на 100) -> високосний

not_leap:
    mov eax, 4
    mov ebx, 1
    mov ecx, not_leap_msg
    mov edx, not_leap_len
    int 0x80
    jmp exit

is_leap:
    mov eax, 4
    mov ebx, 1
    mov ecx, leap_msg
    mov edx, leap_len
    int 0x80

exit:
    mov eax, 1
    xor ebx, ebx
    int 0x80
