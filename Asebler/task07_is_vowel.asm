; Завдання 7: Перевірка, чи є задана літера голосною
; Стиль: Студент 4-го курсу

section .data
    char db 'O'         ; Задана літера
    vowels db 'aeiouyAEIOUY', 0 ; Список голосних (малі + великі)
    v_len equ $ - vowels
    
    yes_msg db 'Літера є голосною', 0xA, 0
    yes_len equ $ - yes_msg
    no_msg db 'Літера не є голосною', 0xA, 0
    no_len equ $ - no_msg

section .text
    global _start

_start:
    mov al, [char]      ; Завантажуємо символ
    mov esi, vowels     ; Адреса списку голосних
    mov ecx, v_len      ; Кількість голосних для перевірки

check_loop:
    cmp al, [esi]       ; Порівнюємо з поточною голосною
    je is_vowel         ; Якщо збіглося
    inc esi             ; Наступна голосна
    loop check_loop     ; Повторюємо ecx разів

    ; Якщо не знайшли в списку
    mov eax, 4
    mov ebx, 1
    mov ecx, no_msg
    mov edx, no_len
    int 0x80
    jmp exit_prog

is_vowel:
    mov eax, 4
    mov ebx, 1
    mov ecx, yes_msg
    mov edx, yes_len
    int 0x80

exit_prog:
    mov eax, 1
    xor ebx, ebx
    int 0x80
