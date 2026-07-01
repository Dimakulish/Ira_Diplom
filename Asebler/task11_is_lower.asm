; Завдання 11: Перевірка, чи є задана літера англійського алфавіту маленькою
; Стиль: Студент 4-го курсу

section .data
    char db 'g'         ; Задана літера
    yes_msg db 'Літера є маленькою', 0xA, 0
    yes_len equ $ - yes_msg
    no_msg db 'Літера не є маленькою (або не літера)', 0xA, 0
    no_len equ $ - no_msg

section .text
    global _start

_start:
    mov al, [char]
    
    ; Перевірка діапазону 'a' - 'z'
    cmp al, 'a'
    jl not_lower        ; Якщо менше за 'a'
    cmp al, 'z'
    jg not_lower        ; Якщо більше за 'z'

    ; Якщо в діапазоні
    mov eax, 4
    mov ebx, 1
    mov ecx, yes_msg
    mov edx, yes_len
    int 0x80
    jmp exit

not_lower:
    mov eax, 4
    mov ebx, 1
    mov ecx, no_msg
    mov edx, no_len
    int 0x80

exit:
    mov eax, 1
    xor ebx, ebx
    int 0x80
