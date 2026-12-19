package jp.co.aon.opencalendar;

import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.widget.RemoteViews;
import java.time.*;

public final class Widget extends AppWidgetProvider {
    @Override public void onReceive(Context c, Intent intent) {
        super.onReceive(c,intent);
        if(Intent.ACTION_DATE_CHANGED.equals(intent.getAction()) ||
           Intent.ACTION_TIMEZONE_CHANGED.equals(intent.getAction())) {
            AppWidgetManager manager=AppWidgetManager.getInstance(c);
            onUpdate(c,manager,manager.getAppWidgetIds(new ComponentName(c,Widget.class)));
        }
    }
    @Override public void onUpdate(Context c, AppWidgetManager manager, int[] ids) {
        LocalDate today=LocalDate.now();
        Bitmap image=Bitmap.createBitmap(840,504,Bitmap.Config.RGB_565);
        Canvas canvas=new Canvas(image);
        canvas.drawColor(0xffeef3f6);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTextAlign(Paint.Align.CENTER);
        for(int i=0;i<3;i++){
            YearMonth month=YearMonth.from(today).plusMonths(i-1);
            int x=140+i*280;
            p.setColor(0xff183246);
            p.setTextSize(34);
            canvas.drawText(month.toString(),x,54,p);
            p.setTextSize(27);
            for(int j=0;j<7;j++)canvas.drawText("SMTWTFS".substring(j,j+1),x-111+j*37,110,p);
            int start=month.atDay(1).getDayOfWeek().getValue()%7;
            for(int day=1;day<=month.lengthOfMonth();day++){
                int cell=start+day-1,col=cell%7;
                int left=x-111+col*37,top=169+cell/7*58;
                p.setColor(col==0?0xffb12d4c:col==6?0xff245bc1:0xff183246);
                if(month.atDay(day).equals(today)){
                    p.setColor(0xff00756a);
                    canvas.drawCircle(left,top-10,19,p);
                    p.setColor(Color.WHITE);
                }
                canvas.drawText(String.valueOf(day),left,top,p);
            }
        }
        RemoteViews views=new RemoteViews(c.getPackageName(),R.layout.calendar);
        views.setContentDescription(R.id.calendar, c.getString(R.string.app_name) + " " + today);
        views.setImageViewBitmap(R.id.calendar,image);
        views.setOnClickPendingIntent(R.id.calendar,PendingIntent.getActivity(c,0,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE));
        manager.updateAppWidget(ids,views);
    }
}
