; Завдання 26: Визначення, чи є введений символ буквою чи цифрою
; Стиль: Студент 4-го курсу

section .data
    prompt db 'Введіть символ: ', 0
    p_len equ $ - prompt
    yes_msg db 0xA, 'Це буква або цифра', 0xA, 0
    yes_len equ $ - yes_msg
    no_msg db 0xA, 'Це інший символ', 0xA, 0
    no_len equ $ - no_msg

section .bss
    char resb 1

section .text
    global _start

_start:
    ; Підказка
    mov eax, 4
    mov ebx, 1
    mov ecx, prompt
    mov edx, p_len
    int 0x80

    ; Зчитування
    mov eax, 3
    mov ebx, 0
    mov ecx, char
    mov edx, 1
    int 0x80

    mov al, [char]

    ; Перевірка цифр '0'-'9'
    cmp al, '0'
    jl check_letters
    cmp al, '9'
    jle is_alnum

check_letters:
    ; Перевірка 'A'-'Z'
    cmp al, 'A'
    jl check_lower
    cmp al, 'Z'
    jle is_alnum

check_lower:
    ; Перевірка 'a'-'z'
    cmp al, 'a'
    jl not_alnum
    cmp al, 'z'
    jle is_alnum

not_alnum:
    mov eax, 4
    mov ebx, 1
    mov ecx, no_msg
    mov edx, no_len
    int 0x80
    jmp exit

is_alnum:
    mov eax, 4
    mov ebx, 1
    mov ecx, yes_msg
    mov edx, yes_len
    int 0x80

exit:
    mov eax, 1
    xor ebx, ebx
    int 0x80
