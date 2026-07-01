; Завдання 19: Визначення, чи є символ роздільником (пробіл або новий рядок)
; Стиль: Студент 4-го курсу

section .data
    char db 0xA         ; Перевіряємо цей символ (зараз новий рядок)
    sep_msg db 'Це роздільник (пробіл або новий рядок)', 0xA, 0
    sep_len equ $ - sep_msg
    not_sep_msg db 'Це не роздільник', 0xA, 0
    not_sep_len equ $ - not_sep_msg

section .text
    global _start

_start:
    mov al, [char]
    
    cmp al, ' '         ; Пробіл
    je is_sep
    
    cmp al, 0xA         ; Новий рядок (Line Feed)
    je is_sep

    ; Якщо не роздільник
    mov eax, 4
    mov ebx, 1
    mov ecx, not_sep_msg
    mov edx, not_sep_len
    int 0x80
    jmp end_p

is_sep:
    mov eax, 4
    mov ebx, 1
    mov ecx, sep_msg
    mov edx, sep_len
    int 0x80

end_p:
    mov eax, 1
    xor ebx, ebx
    int 0x80
