; Завдання 2: Зчитування та виведення одного символу з клавіатури
; Стиль: Студент 4-го курсу

section .data
    prompt db 'Введіть один символ: ', 0
    prompt_len equ $ - prompt
    result_msg db 0xA, 'Ви ввели: ', 0
    res_len equ $ - result_msg

section .bss
    char resb 1         ; Резервуємо 1 байт для символу

section .text
    global _start

_start:
    ; Виводимо підказку
    mov eax, 4
    mov ebx, 1
    mov ecx, prompt
    mov edx, prompt_len
    int 0x80

    ; Зчитуємо символ (sys_read, eax = 3)
    mov eax, 3          ; Номер системного виклику read
    mov ebx, 0          ; Файловий дескриптор (stdin)
    mov ecx, char       ; Буфер для запису
    mov edx, 1          ; Кількість байтів
    int 0x80

    ; Виводимо текст повідомлення про результат
    mov eax, 4
    mov ebx, 1
    mov ecx, result_msg
    mov edx, res_len
    int 0x80

    ; Виводимо сам зчитаний символ
    mov eax, 4
    mov ebx, 1
    mov ecx, char
    mov edx, 1
    int 0x80

    ; Новий рядок для краси
    mov byte [char], 0xA
    mov eax, 4
    mov ebx, 1
    mov ecx, char
    mov edx, 1
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
