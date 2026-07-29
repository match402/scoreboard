#include <bits/stdc++.h>
#include <thread>
#include <chrono>
using namespace std;
void setCursorVisibility(bool visible) {
    if (visible) {
        std::cout << "\033[?25h";  // カーソルを表示
    } else {
        std::cout << "\033[?25l";  // カーソルを非表示
    }
    std::cout << std::flush;  // バッファをフラッシュして即座に反映
}
void moveCursorRight(int i,int flag) {
    if (flag) cout << "\033[" << (9 + i*2 + 1) << "C";
    else cout << "\033[" << (9 + i*2) << "C";
}
void moveCursorUp() {
    cout << "\033[F";
}
void waitStep(int flag, int sleep_ms){
    if(flag == 0){
        this_thread::sleep_for(chrono::milliseconds(sleep_ms));
    }
    else{
        cin.get(); // Enter待ち
    }
}
struct Data {
    std::string name;
    float value1;
    float value2;
    int team[2][20]; //1次元目が自チーム、2次元目は相手チーム
    string teki[20];
    int match_num=0;
};

int main() {
    srand((unsigned)time(NULL));

    int n;
    std::cout << "チーム数を指定してください: ";
    std::cin >> n;

    std::vector<Data> elements; // 構造体のベクトルで格納

    for (int i = 0; i < n; ++i) {
        Data temp;
        std::cout << i + 1 << " 回目の入力 - 名前、投手力、攻撃力を入力: ";
        std::cin >> temp.name >> temp.value1 >> temp.value2; // 各データを入力
        elements.push_back(temp); // ベクトルに追加
    }

    for (int i = 0; i < n; ++i) {
        if(elements[i].name.size() > 12){
            cout << elements[i].name << "を4文字に：";
            cin >> elements[i].name;
        }
    }


    while(1){
        int i, j, point[2][10000], sum[2], keep, score[200][200], ining, tie[1000];
        double prob0, t1, t2, ts, tk, p1, p2;
        string senkou, koukou;

        
        bool found = false;
        while(found == false){
            cout << "先攻チーム名: "; cin >> senkou;
            for (const auto& elem : elements) {
                if (elem.name == senkou) { // 名前が一致する要素を検索
                    p1 = elem.value1;
                    t1 = elem.value2;
                    found = true;
                }
            }
            if(found == false) cout << "やり直し" << endl;
        }
        
        found = false;
        while(found == false){
            cout << "後攻チーム名: "; cin >> koukou;
            for (const auto& elem : elements) {
                if (elem.name == koukou) { // 名前が一致する要素を検索
                    p2 = elem.value1;
                    t2 = elem.value2;
                    found = true;
                }
            }
            if(found == false) cout << "やり直し" << endl;
        }
        cout << endl;

        for (auto& elem : elements) {
            if (senkou == elem.name && elem.match_num > 0) { // 名前が一致する要素を検索
                cout << senkou << "の勝ち上がり" << endl;
                for(int maru = 0; maru < elem.match_num; maru++){
                    cout << senkou << " " << setw(2) << elem.team[0][maru] << " － " << setw(2) << elem.team[1][maru] << "  " << elem.teki[maru] << endl;
                }
                cout << endl;
            }
        }
        for (auto& elem : elements){
            if (koukou == elem.name && elem.match_num > 0) {
                cout << koukou << "の勝ち上がり" << endl;
                for(int maru = 0; maru < elem.match_num; maru++){
                    cout << koukou << " " << setw(2) << elem.team[0][maru] << " － " << setw(2) << elem.team[1][maru] << "  " << elem.teki[maru] << endl;
                }
            }
        }

        int matchCount;
        cout << endl << "対戦回数: "; cin >> matchCount;

        if (cin.fail()) {
            while(cin.fail()){
                cin.clear(); // エラーフラグをクリア
                cin.ignore(numeric_limits<streamsize>::max(), '\n'); // バッファをクリア
                std::cout << "やり直し" << endl;
                cout << "対戦回数: "; cin >> matchCount;
        }
        }

        int wait_flag=0;
        if(matchCount==1){
            cout << "0 or 1(enter): " << endl;
            cin >> wait_flag;
            cin.ignore(numeric_limits<streamsize>::max(), '\n'); // ←ここだけ
        }
        if (cin.fail()) {
            while(cin.fail()){
                cin.clear(); // エラーフラグをクリア
                cin.ignore(numeric_limits<streamsize>::max(), '\n'); // バッファをクリア
                std::cout << "やり直し" << endl;
                cout << "0 or 1: "; cin >> wait_flag;
                cin.ignore(numeric_limits<streamsize>::max(), '\n'); // ←ここだけ
        }
        }
        auto calculate_prob = [](double diff) -> double {
            double prob;
            if (diff > 0) prob = (71 - 1.0 * diff) / 100;
            else prob = (71 - 1.0 * diff) / 100;
            return min(prob, 0.999);
        };
        for(i=0;i<1000;i++){
            if(i<300) tie[i] = 0;
            else if(i<550) tie[i] = 1;
            else if(i<750) tie[i] = 2;
            else if(i<880) tie[i] = 3;
            else if(i<970) tie[i] = 4;
            else tie[i] = 5;
        }
        auto setup_points = [&](double ts, double tk) {
            // 先攻チームの得点確率
            prob0 = calculate_prob(ts);
            for (i = 0; i < 10000; i++) {
                if (i < 10000 * prob0) point[0][i] = 0;
                else if (i < 10000 * (prob0 + (1 - prob0) * 0.166 / 0.29)) point[0][i] = 1;
                else if (i < 10000 * (prob0 + (1 - prob0) * 0.166 / 0.29 + (1 - prob0) * 0.078 / 0.29)) point[0][i] = 2;
                else if (i < 10000 * (prob0 + (1 - prob0) * 0.166 / 0.29 + (1 - prob0) * 0.078 / 0.29 + (1 - prob0) * 0.0255 / 0.29)) point[0][i] = 3;
                else if (i < 10000 * (prob0 + (1 - prob0) * 0.166 / 0.29 + (1 - prob0) * 0.078 / 0.29 + (1 - prob0) * 0.0255 / 0.29 + (1 - prob0) * 0.0125 / 0.29)) point[0][i] = 4;
                else point[0][i] = 5;
            }

            // 後攻チームの得点確率
            prob0 = calculate_prob(tk);
            for (i = 0; i < 10000; i++) {
                if (i < 10000 * prob0) point[1][i] = 0;
                else if (i < (int)10000 * (double)(prob0 + (1 - prob0) * 0.166 / 0.29)) point[1][i] = 1;
                else if (i < (int)10000 * (double)(prob0 + (1 - prob0) * 0.166 / 0.29 + (1 - prob0) * 0.078 / 0.29)) point[1][i] = 2;
                else if (i < (int)10000 * (double)(prob0 + (1 - prob0) * 0.166 / 0.29 + (1 - prob0) * 0.078 / 0.29 + (1 - prob0) * 0.0255 / 0.29)) point[1][i] = 3;
                else if (i < (int)10000 * (double)(prob0 + (1 - prob0) * 0.166 / 0.29 + (1 - prob0) * 0.078 / 0.29 + (1 - prob0) * 0.0255 / 0.29 + (1 - prob0) * 0.0125 / 0.29)) point[1][i] = 4;
                else point[1][i] = 5;
            }
        };
        int tokusitu=0;
        int goukei1 = 0;
        int goukei2 = 0;
        int goukei = 0;
        int win = 0, lose = 0, wake = 0;
        int ren_flag = 0, max_win = 0, max_lose = 0, temp_ren = 0; 
        int s[matchCount],k[matchCount];
        int flag_wake=0;
        for (int match = 0; match < matchCount; match++) {
            ining = 8;
            int flag = 0;

            if (match % 2 == 0) {
                // 偶数試合: 入力順に試合
                setup_points(t1 - p2, t2 - p1);
            } else {
                // 奇数試合: 入れ替えた順に試合
                setup_points(t2 - p1, t1 - p2);
            }

            for (i = 0; i < 2; i++) {
                sum[i] = 0;
                for (j = 0; j < 9; j++) {
                    keep = point[i][rand() % 10000];
                    if (keep == 5) {
                        int k = 5;
                        while (k == 5) {
                            k = point[i][rand() % 10000];
                            keep += k;
                        }
                    }
                    if (i == 1 && j == 8 && sum[0] < sum[1]) {
                        flag = 1;
                        break;
                    }
                    score[i][j] = keep;
                    sum[i] += keep;
                }
            }
            goukei1 += sum[match%2];
            goukei2 += sum[(match+1)%2];
            tokusitu += sum[match%2] - sum[(match+1)%2];
            if (sum[match%2] > sum[(match+1)%2]) win += 1;
            else if(sum[match%2] == sum[(match+1)%2]) wake += 1;
            else lose += 1;
            
            //if (sum[0] == sum[1] && matchCount != 3) {
            if (sum[0] == sum[1]){
                int k = 9;
                while (sum[0] == sum[1]) {
                    keep = tie[rand() % 1000];
                    int keep2 = tie[rand() % 1000];
                    if (keep == 5) {
                        int t = 5;
                        while (t == 5) {
                            t = tie[rand() % 1000];
                            keep += t;
                        }
                    }
                    if (keep2 == 5) {
                        int s = 5;
                        while (s == 5) {
                            s = tie[rand() % 1000];
                            keep2 += s;
                        }
                    }
                    score[0][k] = keep;
                    score[1][k] = keep2;
                    sum[0] += keep;
                    sum[1] += keep2;
                    k++;
                }
                ining = k - 1;
                flag_wake = 1;
            }
            s[match] = sum[match%2];
            k[match] = sum[(match+1)%2];
            if (sum[match%2] > sum[(match+1)%2]){
                if(ren_flag >= 0) ren_flag++;
                else ren_flag = 1;
                if (max_win < ren_flag) max_win = ren_flag;
            }
            else if(sum[match%2] < sum[(match+1)%2]){
                if (ren_flag <= 0) ren_flag--;
                else ren_flag = -1;
                if (max_lose > ren_flag) max_lose = ren_flag;
            }
            cout << "試合 " << match + 1 << endl;

            int maxNameLength = int(max(senkou.length(), koukou.length()));
            int sleep = (int)400/matchCount;
            if(match % 2 == 0) cout << senkou << endl << koukou;
            else cout << koukou << endl << senkou;
            setCursorVisibility(false);
            moveCursorUp();
            int tmp_sum1=0, tmp_sum2=0;
            for (i = 0; i <= ining; i++){
                if (i<=9) moveCursorRight(i,0);
                else moveCursorRight(i,1);
                waitStep(wait_flag, sleep);
                if(wait_flag){
                    moveCursorUp();
                    //if(i!=0) moveCursorUp();
                    moveCursorRight(i,(i>9));
                }
                if (i==9) cout << " ";
                cout <<score[0][i] << " ";
                tmp_sum1 += score[0][i];
                moveCursorRight(4-i,1);
                cout << tmp_sum1 << flush;
                cout << endl;
                if (i<=9) moveCursorRight(i,0);
                else moveCursorRight(i,1);
                waitStep(wait_flag, sleep);
                if(wait_flag){
                    moveCursorUp();//moveCursorUp();
                    moveCursorRight(i,(i>9));
                }
                if (flag==1 && i == ining){
                    cout << "/ " << flush;
                    moveCursorUp();
                    continue;
                }
                if (i==9) cout << " ";
                cout << score[1][i] << " " << flush;
                tmp_sum2 += score[1][i];
                moveCursorRight(4-i,1);
                cout << tmp_sum2 << flush;
                moveCursorUp();
            }
            int sleep2 = (int)300/matchCount, sleep3 = (int)1000/matchCount;
            this_thread::sleep_for(chrono::milliseconds(sleep2));
            moveCursorRight(i,0);
            cout << "  " << sum[0] << endl << flush;
            moveCursorRight(i,0);
            cout << "  " << sum[1] << endl << endl << flush;
            this_thread::sleep_for(chrono::milliseconds(sleep3));

        }
        if(matchCount == 1){
            int senkou_wake, koukou_wake=0;
            if (flag_wake == 1){
                cout << senkou << "得点："; cin >> senkou_wake;
                if (cin.fail()) {
                    while(cin.fail()){
                        cin.clear(); // エラーフラグをクリア
                        cin.ignore(numeric_limits<streamsize>::max(), '\n'); // バッファをクリア
                        std::cout << "やり直し" << endl;
                        cout << senkou << "得点: "; cin >> senkou_wake;
                }
                }
                cout << koukou << "得点："; cin >> koukou_wake;
                if (cin.fail()) {
                    while(cin.fail()){
                        cin.clear(); // エラーフラグをクリア
                        cin.ignore(numeric_limits<streamsize>::max(), '\n'); // バッファをクリア
                        std::cout << "やり直し" << endl;
                        cout << koukou << "得点: "; cin >> koukou_wake;
                }
                }
            }
            for (auto& elem : elements) {
                if (senkou == elem.name && flag_wake == 0) { // 名前が一致する要素を検索
                    elem.team[0][elem.match_num] = sum[0];
                    elem.team[1][elem.match_num] = sum[1];
                    elem.teki[elem.match_num] = koukou;
                    elem.match_num++;
                }
                if (senkou == elem.name && flag_wake == 1) { // 名前が一致する要素を検索
                    elem.team[0][elem.match_num] = senkou_wake;
                    elem.team[1][elem.match_num] = koukou_wake;
                    elem.teki[elem.match_num] = koukou;
                    elem.match_num++;
                }
                if (koukou == elem.name && flag_wake == 0) {
                    elem.team[0][elem.match_num] = sum[1];
                    elem.team[1][elem.match_num] = sum[0];
                    elem.teki[elem.match_num] = senkou;
                    elem.match_num++;
                }
                if (koukou == elem.name && flag_wake == 1) {
                    elem.team[0][elem.match_num] = koukou_wake;
                    elem.team[1][elem.match_num] = senkou_wake;
                    elem.teki[elem.match_num] = senkou;
                    elem.match_num++;
                }
            }
        }

    
        for(int match = 0; match<matchCount; match++){
            cout << senkou << " " << setw(2) <<s[match] << " － " << setw(2) << k[match] << "  " << koukou << endl;
        }
        cout << endl << senkou << " " << win << "勝 " << wake << "分 " << lose << "勝 " << koukou << endl << endl; 
        cout << "得失点差 - " << senkou << " : " << goukei1 - goukei2 << "点" <<endl;
        cout << senkou << " " << goukei1 << "－" << " " << goukei2 << " " << koukou << endl;
        cout << "合計得点" << goukei1 + goukei2 << endl << endl;
        cout << senkou << " - 最多連勝: " << max_win << endl << koukou << " - 最多連勝: " << -max_lose << endl;
        setCursorVisibility(true);
        cout << endl << endl;
    }

}
