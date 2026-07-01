; Завдання 22: Перевірка, чи є заданий символ грифом (видимим символом)
; Стиль: Студент 4-го курсу. Гриф - це символи ASCII від 33 до 126.

section .data
    char db '?'         ; Заданий символ
    yes_msg db 'Символ є грифом', 0xA, 0
    yes_len equ $ - yes_msg
    no_msg db 'Символ не є грифом (пробіл або спецсимвол)', 0xA, 0
    no_len equ $ - no_msg

section .text
    global _start

_start:
    mov al, [char]

    ; Перевіряємо діапазон видимих символів
    cmp al, 33
    jl not_glyph        ; Менше 33 (пробіл і керуючі символи)
    cmp al, 126
    jg not_glyph        ; Більше 126 (DEL і вище)

    ; Якщо в діапазоні
    mov eax, 4
    mov ebx, 1
    mov ecx, yes_msg
    mov edx, yes_len
    int 0x80
    jmp exit

not_glyph:
    mov eax, 4
    mov ebx, 1
    mov ecx, no_msg
    mov edx, no_len
    int 0x80

exit:
    mov eax, 1
    xor ebx, ebx
    int 0x80
