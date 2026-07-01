; Завдання 15: Перевірка, чи є заданий символ цифрою або літерою
; Стиль: Студент 4-го курсу

section .data
    char db '5'         ; Символ для перевірки
    yes_msg db 'Це цифра або літера', 0xA, 0
    yes_len equ $ - yes_msg
    no_msg db 'Це інший символ', 0xA, 0
    no_len equ $ - no_msg

section .text
    global _start

_start:
    mov al, [char]

    ; Перевірка на цифру '0'-'9'
    cmp al, '0'
    jl check_letter
    cmp al, '9'
    jle is_alnum

check_letter:
    ; Перевірка на велику літеру 'A'-'Z'
    cmp al, 'A'
    jl check_lower
    cmp al, 'Z'
    jle is_alnum

check_lower:
    ; Перевірка на маленьку літеру 'a'-'z'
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
